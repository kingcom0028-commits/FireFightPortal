import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";

// Initialize Stripe only if keys are provided
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
}) : null;

const createTournamentSchema = z.object({
  name: z.string().min(1),
  mode: z.string(),
  map: z.string().optional(),
  entryFee: z.string(),
  prizePool: z.string(),
  maxTeams: z.number().optional(),
  startTime: z.string(),
  rules: z.string().optional(),
});

const createTeamSchema = z.object({
  name: z.string().min(1),
  logo: z.string().optional(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Tournament routes
  app.get("/api/tournaments", async (req, res) => {
    try {
      const { status } = req.query;
      const tournaments = await storage.getTournaments(status as string);
      res.json(tournaments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/tournaments/:id", async (req, res) => {
    try {
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      const registrations = await storage.getTournamentRegistrations(req.params.id);
      res.json({ ...tournament, registrations: registrations.length });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/tournaments", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.sendStatus(403);
    }

    try {
      const validatedData = createTournamentSchema.parse(req.body);
      const tournament = await storage.createTournament({
        ...validatedData,
        startTime: new Date(validatedData.startTime),
        createdBy: req.user.id,
      });
      res.status(201).json(tournament);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/tournaments/:id/join", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      const { teamId } = req.body;
      const tournament = await storage.getTournament(req.params.id);
      
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }

      // Check if user has sufficient balance
      const entryFee = parseFloat(tournament.entryFee);
      const userBalance = parseFloat(req.user.walletBalance || "0");
      
      if (userBalance < entryFee) {
        return res.status(400).json({ message: "Insufficient wallet balance" });
      }

      // Create tournament entry transaction
      const transaction = await storage.createTransaction({
        userId: req.user.id,
        type: "tournament_entry",
        amount: `-${tournament.entryFee}`,
        description: `Entry fee for ${tournament.name}`,
        status: "completed",
      });

      // Update user balance
      const newBalance = (userBalance - entryFee).toFixed(2);
      await storage.updateUserBalance(req.user.id, newBalance);

      // Register for tournament
      const registration = await storage.registerForTournament(
        req.params.id,
        teamId,
        req.user.id
      );

      // Send notification
      await storage.createNotification({
        userId: req.user.id,
        title: "Tournament Registration Successful",
        message: `You have successfully joined ${tournament.name}`,
        type: "success",
      });

      res.json({ registration, transaction });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Team routes
  app.get("/api/teams", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      const teams = await storage.getTeamsByUser(req.user.id);
      res.json(teams);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/teams", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      const validatedData = createTeamSchema.parse(req.body);
      const team = await storage.createTeam({
        ...validatedData,
        captainId: req.user.id,
      });

      // Add creator as captain
      await storage.addTeamMember(team.id, req.user.id, "captain");

      res.status(201).json(team);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/teams/:id/members", async (req, res) => {
    try {
      const members = await storage.getTeamMembers(req.params.id);
      res.json(members);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Wallet and Transaction routes
  app.get("/api/transactions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      const transactions = await storage.getTransactions(req.user.id);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/create-payment-intent", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    if (!stripe) {
      return res.status(503).json({ message: "Payment service is not available" });
    }

    try {
      const { amount } = req.body;
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "inr",
        metadata: {
          userId: req.user.id,
          type: "add_funds",
        },
      });

      // Create pending transaction
      await storage.createTransaction({
        userId: req.user.id,
        type: "add_funds",
        amount: amount.toString(),
        status: "pending",
        stripePaymentIntentId: paymentIntent.id,
        description: "Add funds to wallet",
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  app.post("/api/confirm-payment", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    if (!stripe) {
      return res.status(503).json({ message: "Payment service is not available" });
    }

    try {
      const { paymentIntentId } = req.body;
      
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status === "succeeded") {
        // Update transaction status
        const transactions = await storage.getTransactions(req.user.id);
        const transaction = transactions.find(t => t.stripePaymentIntentId === paymentIntentId);
        
        if (transaction) {
          await storage.updateTransaction(transaction.id, "completed");
          
          // Update user balance
          const currentBalance = parseFloat(req.user.walletBalance || "0");
          const addedAmount = parseFloat(transaction.amount);
          const newBalance = (currentBalance + addedAmount).toFixed(2);
          
          await storage.updateUserBalance(req.user.id, newBalance);
          
          res.json({ success: true, newBalance });
        }
      } else {
        res.status(400).json({ message: "Payment not completed" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Leaderboard routes
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const { tournamentId } = req.query;
      const leaderboard = await storage.getLeaderboard(tournamentId as string);
      res.json(leaderboard);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Notification routes
  app.get("/api/notifications", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      const notifications = await storage.getNotifications(req.user.id);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/notifications/:id/read", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      await storage.markNotificationRead(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin routes
  app.get("/api/admin/stats", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.sendStatus(403);
    }

    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.sendStatus(403);
    }

    try {
      // Get all users (implement pagination later)
      res.json({ message: "Admin users endpoint - implement pagination" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/transactions", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.sendStatus(403);
    }

    try {
      const transactions = await storage.getTransactions();
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // User stats
  app.get("/api/user/stats", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      const stats = await storage.getUserStats(req.user.id);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup for real-time updates
  const wss = new WebSocketServer({ 
    server: httpServer, 
    path: '/ws' 
  });

  wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected to WebSocket');
    
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        // Handle different message types for real-time updates
        console.log('Received WebSocket message:', data);
      } catch (error) {
        console.error('Invalid WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });

    // Send initial connection confirmation
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'connection', status: 'connected' }));
    }
  });

  return httpServer;
}
