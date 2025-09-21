
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { JoinTournamentModal } from "@/components/modals/join-tournament-modal";
import { 
  Trophy, 
  Users, 
  Clock, 
  MapPin, 
  DollarSign,
  Calendar,
  Star,
  Shield,
  Target,
  Copy,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";

export default function TournamentDetailsPage() {
  const [, params] = useRoute("/tournaments/:id");
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const tournamentId = params?.id;

  const { data: tournament, isLoading } = useQuery({
    queryKey: [`/api/tournaments/${tournamentId}`],
    enabled: !!tournamentId,
  });

  const { data: teamMembers } = useQuery({
    queryKey: [`/api/tournaments/${tournamentId}/teams`],
    enabled: !!tournamentId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-64 bg-muted rounded-xl" />
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 h-96 bg-muted rounded-xl" />
              <div className="h-96 bg-muted rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Tournament Not Found</h1>
          <Link href="/tournaments">
            <Button variant="outline">Back to Tournaments</Button>
          </Link>
        </div>
      </div>
    );
  }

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

  const formatTimeUntilStart = (startTime: string) => {
    const start = new Date(startTime);
    const now = new Date();
    const diff = start.getTime() - now.getTime();

    if (diff <= 0) return "Started";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <>
      <div className="min-h-screen bg-background">
        <Navbar />
        
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Back Button */}
          <Link href="/tournaments">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Tournaments
            </Button>
          </Link>

          {/* Tournament Header */}
          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                      <Trophy className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold mb-2">{tournament.name}</h1>
                      <div className="flex items-center gap-4">
                        <Badge className={getStatusColor(tournament.status)}>
                          {tournament.status.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{tournament.mode}</Badge>
                        {tournament.map && (
                          <Badge variant="outline">
                            <MapPin className="w-3 h-3 mr-1" />
                            {tournament.map}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <DollarSign className="w-5 h-5 mx-auto mb-1 text-primary" />
                      <div className="text-sm text-muted-foreground">Entry Fee</div>
                      <div className="font-semibold">₹{tournament.entryFee}</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <Trophy className="w-5 h-5 mx-auto mb-1 text-yellow-500" />
                      <div className="text-sm text-muted-foreground">Prize Pool</div>
                      <div className="font-semibold">₹{tournament.prizePool}</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <Users className="w-5 h-5 mx-auto mb-1 text-blue-500" />
                      <div className="text-sm text-muted-foreground">Registered</div>
                      <div className="font-semibold">{tournament.registrations || 0}/{tournament.maxTeams}</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <Clock className="w-5 h-5 mx-auto mb-1 text-green-500" />
                      <div className="text-sm text-muted-foreground">Starts In</div>
                      <div className="font-semibold">{formatTimeUntilStart(tournament.startTime)}</div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 md:mt-0 md:ml-8">
                  <Button 
                    onClick={() => setIsJoinModalOpen(true)}
                    size="lg"
                    className="w-full md:w-auto bg-gradient-to-r from-primary to-accent"
                    disabled={tournament.status === "completed" || tournament.status === "live"}
                  >
                    <Trophy className="w-5 h-5 mr-2" />
                    {tournament.status === "completed" ? "Tournament Ended" : 
                     tournament.status === "live" ? "Tournament Live" : "Join Tournament"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-8">
              {/* Tournament Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    Tournament Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-muted-foreground">Start Time</span>
                      <p className="font-medium">{new Date(tournament.startTime).toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-sm text-muted-foreground">Game Mode</span>
                      <p className="font-medium">{tournament.mode}</p>
                    </div>
                    <div>
                      <span className="text-sm text-muted-foreground">Max Teams</span>
                      <p className="font-medium">{tournament.maxTeams}</p>
                    </div>
                    <div>
                      <span className="text-sm text-muted-foreground">Status</span>
                      <Badge className={getStatusColor(tournament.status)}>
                        {tournament.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Rules Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="w-5 h-5 mr-2" />
                    Rules & Guidelines
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-muted-foreground">
                      {tournament.rules || "Standard Free Fire tournament rules apply. No hacking, cheating, or exploiting allowed."}
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground mt-4">
                      <li>All participants must join the game room at the specified time</li>
                      <li>Room ID will be shared 15 minutes before the match starts</li>
                      <li>Late entries will not be allowed after match begins</li>
                      <li>Winners will be determined based on final rankings</li>
                      <li>Prize distribution within 24 hours of tournament completion</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              {/* Registered Teams */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Users className="w-5 h-5 mr-2" />
                      Registered Teams ({tournament.registrations || 0})
                    </div>
                    <Badge variant="outline">
                      {tournament.maxTeams - (tournament.registrations || 0)} slots left
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(tournament.registrations || 0) > 0 ? (
                    <div className="grid gap-4">
                      {/* Sample registered teams - replace with actual data */}
                      {[...Array(Math.min(tournament.registrations || 0, 6))].map((_, i) => (
                        <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Avatar>
                              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=team${i}`} />
                              <AvatarFallback>T{i + 1}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">Team Fire{i + 1}</p>
                              <p className="text-sm text-muted-foreground">{tournament.mode === "Solo" ? "Solo Player" : `${tournament.mode === "Duo" ? "2" : "4"} members`}</p>
                            </div>
                          </div>
                          <Badge variant="outline">
                            <Star className="w-3 h-3 mr-1" />
                            {Math.floor(Math.random() * 1000) + 1000}
                          </Badge>
                        </div>
                      ))}
                      {(tournament.registrations || 0) > 6 && (
                        <p className="text-center text-sm text-muted-foreground">
                          And {(tournament.registrations || 0) - 6} more teams...
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No teams registered yet</p>
                      <p className="text-sm text-muted-foreground">Be the first to join!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Prize Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Trophy className="w-5 h-5 mr-2" />
                    Prize Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 rounded-lg border border-yellow-500/20">
                      <span className="flex items-center font-medium">
                        <Trophy className="w-4 h-4 mr-2 text-yellow-500" />
                        1st Place
                      </span>
                      <span className="font-bold text-yellow-500">₹{Math.floor(parseFloat(tournament.prizePool) * 0.5)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-400/10 to-gray-500/10 rounded-lg border border-gray-400/20">
                      <span className="flex items-center font-medium">
                        <Trophy className="w-4 h-4 mr-2 text-gray-400" />
                        2nd Place
                      </span>
                      <span className="font-bold text-gray-400">₹{Math.floor(parseFloat(tournament.prizePool) * 0.3)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-500/10 to-orange-600/10 rounded-lg border border-orange-500/20">
                      <span className="flex items-center font-medium">
                        <Trophy className="w-4 h-4 mr-2 text-orange-500" />
                        3rd Place
                      </span>
                      <span className="font-bold text-orange-500">₹{Math.floor(parseFloat(tournament.prizePool) * 0.2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tournament Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="w-5 h-5 mr-2" />
                    Quick Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Slots</span>
                    <span className="font-medium">{tournament.maxTeams}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Filled</span>
                    <span className="font-medium">{tournament.registrations || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Available</span>
                    <span className="font-medium text-green-500">{tournament.maxTeams - (tournament.registrations || 0)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Entry Fee</span>
                    <span className="font-medium">₹{tournament.entryFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Prize</span>
                    <span className="font-medium text-yellow-500">₹{tournament.prizePool}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Share Tournament */}
              <Card>
                <CardHeader>
                  <CardTitle>Share Tournament</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                    }}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Link
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <JoinTournamentModal
        tournament={tournament}
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />
    </>
  );
}
