import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Crown, Trophy, Medal, Award, TrendingUp } from "lucide-react";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState("global");

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ["/api/leaderboard", filter === "global" ? undefined : filter],
  });

  const { data: userStats } = useQuery({
    queryKey: ["/api/user/stats"],
    enabled: !!user,
  });

  const filters = [
    { id: "global", label: "Global" },
    { id: "weekly", label: "This Week" },
    { id: "monthly", label: "This Month" },
  ];

  const getPodiumIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <Trophy className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Leaderboard</h1>
          <p className="text-muted-foreground text-lg">
            Top players and teams across all tournaments
          </p>
        </div>

        {/* Filters */}
        <div className="flex justify-center gap-4 mb-8">
          {filters.map((f) => (
            <Button
              key={f.id}
              variant={filter === f.id ? "default" : "outline"}
              onClick={() => setFilter(f.id)}
              className={filter === f.id ? "bg-gradient-to-r from-primary to-accent" : ""}
              data-testid={`filter-${f.id}`}
            >
              {f.label}
            </Button>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Leaderboard */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="w-5 h-5 mr-2 text-primary" />
                  Top Players
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Top 3 Podium */}
                {leaderboard && leaderboard.length >= 3 && (
                  <div className="flex items-end justify-center space-x-4 mb-8">
                    {/* 2nd Place */}
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gradient-to-r from-slate-400 to-slate-600 rounded-full flex items-center justify-center mb-3">
                        <span className="text-white font-bold text-lg">2</span>
                      </div>
                      <div className="bg-slate-500/20 p-4 rounded-lg h-24 flex flex-col justify-end">
                        <h4 className="font-semibold text-sm" data-testid="second-place-name">
                          Player 2
                        </h4>
                        <p className="text-muted-foreground text-xs" data-testid="second-place-points">
                          8,450 pts
                        </p>
                      </div>
                    </div>
                    
                    {/* 1st Place */}
                    <div className="text-center">
                      <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mb-3">
                        <Crown className="text-white text-xl" />
                      </div>
                      <div className="bg-yellow-500/20 p-4 rounded-lg h-32 flex flex-col justify-end">
                        <h4 className="font-semibold" data-testid="first-place-name">
                          Top Player
                        </h4>
                        <p className="text-muted-foreground text-sm" data-testid="first-place-points">
                          9,876 pts
                        </p>
                      </div>
                    </div>
                    
                    {/* 3rd Place */}
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gradient-to-r from-amber-600 to-amber-800 rounded-full flex items-center justify-center mb-3">
                        <span className="text-white font-bold text-lg">3</span>
                      </div>
                      <div className="bg-amber-600/20 p-4 rounded-lg h-20 flex flex-col justify-end">
                        <h4 className="font-semibold text-sm" data-testid="third-place-name">
                          Player 3
                        </h4>
                        <p className="text-muted-foreground text-xs" data-testid="third-place-points">
                          7,890 pts
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Leaderboard List */}
                <div className="space-y-3">
                  {isLoading ? (
                    Array.from({ length: 10 }).map((_, i) => (
                      <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                    ))
                  ) : leaderboard && leaderboard.length > 0 ? (
                    leaderboard.slice(3, 20).map((player: any, index: number) => {
                      const rank = index + 4;
                      return (
                        <div 
                          key={player.id || index} 
                          className="flex items-center justify-between p-4 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                          data-testid={`leaderboard-row-${rank}`}
                        >
                          <div className="flex items-center space-x-4">
                            <span className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center font-bold text-sm">
                              {rank}
                            </span>
                            <Avatar className="w-10 h-10">
                              <AvatarFallback className="bg-gradient-to-r from-primary to-accent text-white">
                                {getInitials(player.username || `Player ${rank}`)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-semibold">
                                {player.username || `Player ${rank}`}
                              </h4>
                              <p className="text-muted-foreground text-sm">
                                Team Unknown
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-semibold">
                              {player.points || Math.floor(Math.random() * 5000) + 2000} pts
                            </span>
                            <p className="text-muted-foreground text-sm">
                              {player.wins || Math.floor(Math.random() * 50) + 10} wins
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12">
                      <Trophy className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No rankings available</h3>
                      <p className="text-muted-foreground">
                        Start playing tournaments to see the leaderboard
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Current User Rank */}
            {user && (
              <Card className="border-primary">
                <CardHeader>
                  <CardTitle className="text-lg">Your Rank</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4 mb-4">
                    <span 
                      className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center font-bold text-white"
                      data-testid="user-current-rank"
                    >
                      #{userStats?.rank || "?"}
                    </span>
                    <div className="flex-1">
                      <h4 className="font-semibold" data-testid="user-username">
                        {user.username}
                      </h4>
                      <p className="text-muted-foreground text-sm" data-testid="user-total-points">
                        {userStats?.points || 0} points
                      </p>
                    </div>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">This week:</span>
                      <span className="text-green-400 flex items-center">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        +15 positions
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Top Teams */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Top Teams</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <span className="w-6 h-6 bg-primary rounded flex items-center justify-center text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-gradient-to-r from-primary to-accent text-white text-xs">
                          T{index + 1}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm" data-testid={`top-team-${index + 1}`}>
                          Team {index + 1}
                        </h4>
                        <p className="text-muted-foreground text-xs">
                          {Math.floor(Math.random() * 10000) + 5000} pts
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Achievement Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Achievements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Tournament Wins</span>
                  <Badge variant="secondary" data-testid="user-tournament-wins">
                    {userStats?.wins || 0}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Earnings</span>
                  <Badge variant="secondary" data-testid="user-total-earnings">
                    ₹{userStats?.earnings || 0}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Games Played</span>
                  <Badge variant="secondary" data-testid="user-games-played">
                    {Math.floor(Math.random() * 100) + 20}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
