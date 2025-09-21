import { 
  users, 
  teams, 
  teamMembers,
  tournaments, 
  tournamentRegistrations,
  transactions, 
  leaderboards, 
  notifications,
  type User, 
  type InsertUser,
  type Team,
  type InsertTeam,
  type Tournament,
  type InsertTournament,
  type Transaction,
  type InsertTransaction,
  type Notification,
  type InsertNotification,
  type TeamMember,
  type TournamentRegistration,
  type Leaderboard
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, or } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  sessionStore: session.SessionStore;
  
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserBalance(userId: string, amount: string): Promise<User>;
  
  // Team operations
  getTeam(id: string): Promise<Team | undefined>;
  getTeamsByUser(userId: string): Promise<Team[]>;
  createTeam(team: InsertTeam): Promise<Team>;
  getTeamMembers(teamId: string): Promise<TeamMember[]>;
  addTeamMember(teamId: string, userId: string, role: string): Promise<TeamMember>;
  
  // Tournament operations
  getTournament(id: string): Promise<Tournament | undefined>;
  getTournaments(status?: string): Promise<Tournament[]>;
  createTournament(tournament: InsertTournament): Promise<Tournament>;
  updateTournament(id: string, tournament: Partial<Tournament>): Promise<Tournament>;
  getTournamentRegistrations(tournamentId: string): Promise<TournamentRegistration[]>;
  registerForTournament(tournamentId: string, teamId: string, userId: string): Promise<TournamentRegistration>;
  
  // Transaction operations
  getTransactions(userId?: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, status: string): Promise<Transaction>;
  
  // Leaderboard operations
  getLeaderboard(tournamentId?: string): Promise<Leaderboard[]>;
  updateLeaderboard(tournamentId: string, teamId: string, userId: string, points: number, kills: number): Promise<Leaderboard>;
  
  // Notification operations
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<void>;
  
  // Stats operations
  getAdminStats(): Promise<any>;
  getUserStats(userId: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserBalance(userId: string, amount: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ walletBalance: amount })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getTeam(id: string): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    return team || undefined;
  }

  async getTeamsByUser(userId: string): Promise<Team[]> {
    const userTeams = await db
      .select({ team: teams })
      .from(teams)
      .innerJoin(teamMembers, eq(teams.id, teamMembers.teamId))
      .where(eq(teamMembers.userId, userId));
    
    return userTeams.map(t => t.team);
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const [newTeam] = await db
      .insert(teams)
      .values(team)
      .returning();
    return newTeam;
  }

  async getTeamMembers(teamId: string): Promise<TeamMember[]> {
    return await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.teamId, teamId));
  }

  async addTeamMember(teamId: string, userId: string, role: string): Promise<TeamMember> {
    const [member] = await db
      .insert(teamMembers)
      .values({ teamId, userId, role, invitationStatus: "accepted" })
      .returning();
    return member;
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, id));
    return tournament || undefined;
  }

  async getTournaments(status?: string): Promise<Tournament[]> {
    if (status) {
      return await db
        .select()
        .from(tournaments)
        .where(eq(tournaments.status, status))
        .orderBy(desc(tournaments.startTime));
    }
    return await db
      .select()
      .from(tournaments)
      .orderBy(desc(tournaments.startTime));
  }

  async createTournament(tournament: InsertTournament): Promise<Tournament> {
    const [newTournament] = await db
      .insert(tournaments)
      .values(tournament)
      .returning();
    return newTournament;
  }

  async updateTournament(id: string, tournament: Partial<Tournament>): Promise<Tournament> {
    const [updated] = await db
      .update(tournaments)
      .set(tournament)
      .where(eq(tournaments.id, id))
      .returning();
    return updated;
  }

  async getTournamentRegistrations(tournamentId: string): Promise<TournamentRegistration[]> {
    return await db
      .select()
      .from(tournamentRegistrations)
      .where(eq(tournamentRegistrations.tournamentId, tournamentId));
  }

  async registerForTournament(tournamentId: string, teamId: string, userId: string): Promise<TournamentRegistration> {
    const [registration] = await db
      .insert(tournamentRegistrations)
      .values({ tournamentId, teamId, userId })
      .returning();
    return registration;
  }

  async getTransactions(userId?: string): Promise<Transaction[]> {
    if (userId) {
      return await db
        .select()
        .from(transactions)
        .where(eq(transactions.userId, userId))
        .orderBy(desc(transactions.createdAt));
    }
    return await db
      .select()
      .from(transactions)
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async updateTransaction(id: string, status: string): Promise<Transaction> {
    const [updated] = await db
      .update(transactions)
      .set({ status })
      .where(eq(transactions.id, id))
      .returning();
    return updated;
  }

  async getLeaderboard(tournamentId?: string): Promise<Leaderboard[]> {
    if (tournamentId) {
      return await db
        .select()
        .from(leaderboards)
        .where(eq(leaderboards.tournamentId, tournamentId))
        .orderBy(desc(leaderboards.points));
    }
    return await db
      .select()
      .from(leaderboards)
      .orderBy(desc(leaderboards.points))
      .limit(100);
  }

  async updateLeaderboard(tournamentId: string, teamId: string, userId: string, points: number, kills: number): Promise<Leaderboard> {
    const [updated] = await db
      .insert(leaderboards)
      .values({ tournamentId, teamId, userId, points, kills })
      .onConflictDoUpdate({
        target: [leaderboards.tournamentId, leaderboards.userId],
        set: { points, kills, updatedAt: sql`CURRENT_TIMESTAMP` }
      })
      .returning();
    return updated;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async markNotificationRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async getAdminStats(): Promise<any> {
    const totalTournaments = await db.select({ count: sql<number>`count(*)` }).from(tournaments);
    const totalUsers = await db.select({ count: sql<number>`count(*)` }).from(users);
    const totalRevenue = await db
      .select({ sum: sql<number>`sum(amount)` })
      .from(transactions)
      .where(eq(transactions.status, "completed"));
    const activeTournaments = await db
      .select({ count: sql<number>`count(*)` })
      .from(tournaments)
      .where(or(eq(tournaments.status, "live"), eq(tournaments.status, "scheduled")));

    return {
      totalTournaments: totalTournaments[0]?.count || 0,
      totalUsers: totalUsers[0]?.count || 0,
      totalRevenue: totalRevenue[0]?.sum || 0,
      activeTournaments: activeTournaments[0]?.count || 0,
    };
  }

  async getUserStats(userId: string): Promise<any> {
    const userWins = await db
      .select({ count: sql<number>`count(*)` })
      .from(leaderboards)
      .where(and(eq(leaderboards.userId, userId), eq(leaderboards.rank, 1)));

    const totalEarnings = await db
      .select({ sum: sql<number>`sum(prize)` })
      .from(leaderboards)
      .where(eq(leaderboards.userId, userId));

    const globalRank = await db
      .select({ 
        rank: sql<number>`row_number() over (order by sum(points) desc)` 
      })
      .from(leaderboards)
      .where(eq(leaderboards.userId, userId))
      .groupBy(leaderboards.userId);

    return {
      wins: userWins[0]?.count || 0,
      earnings: totalEarnings[0]?.sum || 0,
      rank: globalRank[0]?.rank || 0,
    };
  }
}

export const storage = new DatabaseStorage();
