import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { TournamentCard } from "@/components/tournament/tournament-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Users, Coins, TrendingUp, Play, UserPlus } from "lucide-react";
import { Link } from "wouter";

export default function HomePage() {
  const { user } = useAuth();

  const { data: tournaments, isLoading: tournamentsLoading } = useQuery({
    queryKey: ["/api/tournaments"],
  });

  const { data: userStats } = useQuery({
    queryKey: ["/api/user/stats"],
    enabled: !!user,
  });

  const featuredTournaments = tournaments?.slice(0, 3) || [];
  const liveTournaments = tournaments?.filter((t: any) => t.status === "live").slice(0, 6) || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-secondary to-muted opacity-90" />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')"
          }}
        />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Fire Fight
                </span>
                <br />
                <span className="text-foreground">Tournaments</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg">
                Join the ultimate Free Fire tournament platform. Compete with the best, win big prizes, and climb the leaderboards.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/tournaments">
                  <Button 
                    size="lg" 
                    className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
                    data-testid="button-join-tournament"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Join Live Tournament
                  </Button>
                </Link>
                <Link href="/teams">
                  <Button 
                    size="lg" 
                    variant="outline"
                    data-testid="button-create-team"
                  >
                    <UserPlus className="w-5 h-5 mr-2" />
                    Create Team
                  </Button>
                </Link>
              </div>
              
              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8">
                <div className="text-center" data-testid="stat-tournaments">
                  <div className="text-3xl font-bold text-primary">
                    {tournaments?.length || 0}
                  </div>
                  <div className="text-muted-foreground">Tournaments</div>
                </div>
                <div className="text-center" data-testid="stat-players">
                  <div className="text-3xl font-bold text-accent">12.5K</div>
                  <div className="text-muted-foreground">Players</div>
                </div>
                <div className="text-center" data-testid="stat-prizes">
                  <div className="text-3xl font-bold text-yellow-500">₹5.2L</div>
                  <div className="text-muted-foreground">Total Prizes</div>
                </div>
              </div>
            </div>
            
            {/* Featured Tournament Card */}
            <div className="space-y-6">
              {featuredTournaments.length > 0 && (
                <div className="glass-effect p-6 rounded-xl border border-border/50">
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    🔥 Featured Tournament
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Entry Fee</span>
                      <span className="font-semibold text-primary">
                        ₹{featuredTournaments[0].entryFee}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Prize Pool</span>
                      <span className="font-semibold text-yellow-500">
                        ₹{featuredTournaments[0].prizePool}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <Badge variant={featuredTournaments[0].status === "live" ? "destructive" : "secondary"}>
                        {featuredTournaments[0].status}
                      </Badge>
                    </div>
                    <Link href="/tournaments">
                      <Button 
                        className="w-full bg-gradient-to-r from-primary to-accent"
                        data-testid="button-join-featured"
                      >
                        Join Now
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Live Tournaments Section */}
      <section className="py-20 bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Live Tournaments</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Choose from a variety of tournament modes and compete for amazing prizes
            </p>
          </div>

          {tournamentsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveTournaments.map((tournament: any) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/tournaments">
              <Button variant="outline" size="lg" data-testid="button-view-all-tournaments">
                View All Tournaments
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* User Dashboard Section */}
      {user && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Your Dashboard</h2>
              <p className="text-muted-foreground text-lg">Track your performance and manage your tournaments</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* User Stats */}
              <div className="lg:col-span-2 space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                          <Trophy className="w-6 h-6 text-primary" />
                        </div>
                        <span className="text-2xl font-bold text-primary" data-testid="user-wins">
                          {userStats?.wins || 0}
                        </span>
                      </div>
                      <h3 className="font-semibold">Total Wins</h3>
                      <p className="text-muted-foreground text-sm">Keep climbing!</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-6 h-6 text-accent" />
                        </div>
                        <span className="text-2xl font-bold text-accent" data-testid="user-rank">
                          #{userStats?.rank || 0}
                        </span>
                      </div>
                      <h3 className="font-semibold">Global Rank</h3>
                      <p className="text-muted-foreground text-sm">Rising up!</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                          <Coins className="w-6 h-6 text-yellow-500" />
                        </div>
                        <span className="text-2xl font-bold text-yellow-500" data-testid="user-earnings">
                          ₹{userStats?.earnings || 0}
                        </span>
                      </div>
                      <h3 className="font-semibold">Total Earnings</h3>
                      <p className="text-muted-foreground text-sm">Well earned!</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Link href="/tournaments">
                      <Button className="w-full bg-gradient-to-r from-primary to-accent" data-testid="button-quick-join">
                        <Play className="w-4 h-4 mr-2" />
                        Join Tournament
                      </Button>
                    </Link>
                    <Link href="/teams">
                      <Button variant="outline" className="w-full" data-testid="button-quick-team">
                        <Users className="w-4 h-4 mr-2" />
                        Create Team
                      </Button>
                    </Link>
                    <Link href="/wallet">
                      <Button variant="outline" className="w-full" data-testid="button-quick-wallet">
                        <Coins className="w-4 h-4 mr-2" />
                        Add Funds
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
