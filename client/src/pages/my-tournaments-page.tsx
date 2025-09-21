
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Trophy, 
  Calendar, 
  Clock, 
  Users, 
  Target,
  DollarSign,
  Star,
  Play,
  CheckCircle,
  Eye
} from "lucide-react";
import { Link } from "wouter";

export default function MyTournamentsPage() {
  const { data: userTournaments, isLoading } = useQuery({
    queryKey: ["/api/user/tournaments"],
  });

  const { data: userStats } = useQuery({
    queryKey: ["/api/user/stats"],
  });

  // Mock data for demonstration
  const mockTournaments = [
    {
      id: "1",
      name: "Fire Fight Championship",
      mode: "Squad",
      status: "live",
      entryFee: "50",
      prizePool: "5000",
      startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      position: null,
      winnings: "0",
      teamName: "Fire Squad Alpha"
    },
    {
      id: "2", 
      name: "Elite Squad Battle",
      mode: "Squad",
      status: "scheduled",
      entryFee: "100",
      prizePool: "15000",
      startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      position: null,
      winnings: "0",
      teamName: "Elite Fighters"
    },
    {
      id: "3",
      name: "Weekly Showdown",
      mode: "Squad", 
      status: "completed",
      entryFee: "30",
      prizePool: "3000",
      startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      position: 3,
      winnings: "600",
      teamName: "Warriors"
    },
    {
      id: "4",
      name: "Midnight Mayhem",
      mode: "Solo",
      status: "completed", 
      entryFee: "40",
      prizePool: "4000",
      startTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      position: 8,
      winnings: "0",
      teamName: "Solo Player"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "live":
        return "bg-green-500/20 text-green-400";
      case "scheduled":
        return "bg-blue-500/20 text-blue-400";
      case "completed":
        return "bg-gray-500/20 text-gray-400";
      default:
        return "bg-purple-500/20 text-purple-400";
    }
  };

  const getPositionBadge = (position: number | null) => {
    if (!position) return null;
    
    if (position === 1) {
      return <Badge className="bg-yellow-500/20 text-yellow-400">🏆 1st Place</Badge>;
    } else if (position === 2) {
      return <Badge className="bg-gray-400/20 text-gray-400">🥈 2nd Place</Badge>;
    } else if (position === 3) {
      return <Badge className="bg-orange-500/20 text-orange-400">🥉 3rd Place</Badge>;
    } else if (position <= 10) {
      return <Badge variant="outline">Top 10 - #{position}</Badge>;
    } else {
      return <Badge variant="outline">#{position}</Badge>;
    }
  };

  const formatTimeUntilStart = (startTime: string) => {
    const start = new Date(startTime);
    const now = new Date();
    const diff = start.getTime() - now.getTime();

    if (diff <= 0) return "Started";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const tournaments = userTournaments || mockTournaments;
  const liveTournaments = tournaments.filter((t: any) => t.status === "live");
  const upcomingTournaments = tournaments.filter((t: any) => t.status === "scheduled");
  const completedTournaments = tournaments.filter((t: any) => t.status === "completed");

  const TournamentCard = ({ tournament }: { tournament: any }) => (
    <Card className="hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">{tournament.name}</h3>
            <div className="flex items-center gap-2 mb-2">
              <Badge className={getStatusColor(tournament.status)}>
                {tournament.status.toUpperCase()}
              </Badge>
              <Badge variant="outline">{tournament.mode}</Badge>
              {tournament.position && getPositionBadge(tournament.position)}
            </div>
            <p className="text-sm text-muted-foreground">Team: {tournament.teamName}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Prize Pool</div>
            <div className="font-semibold text-yellow-500">₹{tournament.prizePool}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <DollarSign className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <div className="text-xs text-muted-foreground">Entry Fee</div>
            <div className="font-medium">₹{tournament.entryFee}</div>
          </div>
          <div className="text-center">
            <Clock className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <div className="text-xs text-muted-foreground">
              {tournament.status === "scheduled" ? "Starts In" : "Started"}
            </div>
            <div className="font-medium">
              {tournament.status === "scheduled" 
                ? formatTimeUntilStart(tournament.startTime)
                : new Date(tournament.startTime).toLocaleDateString()
              }
            </div>
          </div>
          <div className="text-center">
            <Trophy className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <div className="text-xs text-muted-foreground">Winnings</div>
            <div className="font-medium text-green-500">₹{tournament.winnings}</div>
          </div>
        </div>

        <div className="flex gap-2">
          <Link href={`/tournaments/${tournament.id}`}>
            <Button variant="outline" size="sm" className="flex-1">
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </Button>
          </Link>
          {tournament.status === "live" && (
            <Button size="sm" className="flex-1 bg-gradient-to-r from-green-500 to-green-600">
              <Play className="w-4 h-4 mr-2" />
              Join Game
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">My Tournaments</h1>
          <p className="text-muted-foreground">
            Track your tournament history, upcoming matches, and winnings
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <Trophy className="w-8 h-8 mx-auto mb-3 text-primary" />
              <div className="text-2xl font-bold mb-1">{tournaments.length}</div>
              <div className="text-sm text-muted-foreground">Total Tournaments</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Play className="w-8 h-8 mx-auto mb-3 text-green-500" />
              <div className="text-2xl font-bold mb-1 text-green-500">{liveTournaments.length}</div>
              <div className="text-sm text-muted-foreground">Live Now</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Calendar className="w-8 h-8 mx-auto mb-3 text-blue-500" />
              <div className="text-2xl font-bold mb-1 text-blue-500">{upcomingTournaments.length}</div>
              <div className="text-sm text-muted-foreground">Upcoming</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Star className="w-8 h-8 mx-auto mb-3 text-yellow-500" />
              <div className="text-2xl font-bold mb-1 text-yellow-500">
                ₹{tournaments.reduce((sum: number, t: any) => sum + parseFloat(t.winnings || "0"), 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Winnings</div>
            </CardContent>
          </Card>
        </div>

        {/* Tournament Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All ({tournaments.length})</TabsTrigger>
            <TabsTrigger value="live">Live ({liveTournaments.length})</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming ({upcomingTournaments.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedTournaments.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {tournaments.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {tournaments.map((tournament: any) => (
                  <TournamentCard key={tournament.id} tournament={tournament} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No tournaments yet</h3>
                <p className="text-muted-foreground mb-4">
                  Join your first tournament to get started!
                </p>
                <Link href="/tournaments">
                  <Button>Browse Tournaments</Button>
                </Link>
              </div>
            )}
          </TabsContent>

          <TabsContent value="live" className="space-y-4">
            {liveTournaments.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {liveTournaments.map((tournament: any) => (
                  <TournamentCard key={tournament.id} tournament={tournament} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Play className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No live tournaments</h3>
                <p className="text-muted-foreground">
                  You don't have any tournaments currently in progress
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-4">
            {upcomingTournaments.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {upcomingTournaments.map((tournament: any) => (
                  <TournamentCard key={tournament.id} tournament={tournament} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No upcoming tournaments</h3>
                <p className="text-muted-foreground mb-4">
                  Join a tournament to see it here
                </p>
                <Link href="/tournaments">
                  <Button>Browse Tournaments</Button>
                </Link>
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completedTournaments.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {completedTournaments.map((tournament: any) => (
                  <TournamentCard key={tournament.id} tournament={tournament} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No completed tournaments</h3>
                <p className="text-muted-foreground">
                  Your tournament history will appear here
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
