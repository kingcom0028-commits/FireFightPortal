import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Plus, 
  Download,
  Activity,
  Calendar,
  AlertCircle
} from "lucide-react";
import { Link } from "wouter";
import { Redirect } from "wouter";

export default function AdminDashboard() {
  const { user } = useAuth();

  // Redirect non-admin users
  if (user?.role !== "admin") {
    return <Redirect to="/" />;
  }

  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  const { data: tournaments } = useQuery({
    queryKey: ["/api/tournaments"],
  });

  const { data: transactions } = useQuery({
    queryKey: ["/api/admin/transactions"],
  });

  const recentTransactions = transactions?.slice(0, 5) || [];
  const liveTournaments = tournaments?.filter((t: any) => t.status === "live") || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Manage tournaments, users, and platform operations
            </p>
          </div>
          <div className="flex space-x-4">
            <Link href="/admin/tournaments">
              <Button className="bg-gradient-to-r from-primary to-accent" data-testid="button-create-tournament">
                <Plus className="w-4 h-4 mr-2" />
                Create Tournament
              </Button>
            </Link>
            <Button variant="outline" data-testid="button-export-data">
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-primary" />
                </div>
                <Badge className="text-green-400">+12%</Badge>
              </div>
              <h3 className="text-3xl font-bold mb-2" data-testid="stat-total-tournaments">
                {statsLoading ? "..." : adminStats?.totalTournaments || 0}
              </h3>
              <p className="text-muted-foreground">Total Tournaments</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-accent" />
                </div>
                <Badge className="text-green-400">+8%</Badge>
              </div>
              <h3 className="text-3xl font-bold mb-2" data-testid="stat-active-users">
                {statsLoading ? "..." : adminStats?.totalUsers?.toLocaleString() || 0}
              </h3>
              <p className="text-muted-foreground">Active Users</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-yellow-500" />
                </div>
                <Badge className="text-green-400">+25%</Badge>
              </div>
              <h3 className="text-3xl font-bold mb-2" data-testid="stat-total-revenue">
                ₹{statsLoading ? "..." : (adminStats?.totalRevenue || 0).toLocaleString()}
              </h3>
              <p className="text-muted-foreground">Total Revenue</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                </div>
                <Badge className="text-green-400">+18%</Badge>
              </div>
              <h3 className="text-3xl font-bold mb-2" data-testid="stat-live-tournaments">
                {statsLoading ? "..." : adminStats?.activeTournaments || 0}
              </h3>
              <p className="text-muted-foreground">Live Tournaments</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Activities */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="w-5 h-5 mr-2" />
                  Recent Activities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTransactions.length > 0 ? (
                    recentTransactions.map((transaction: any, index: number) => (
                      <div 
                        key={transaction.id || index}
                        className="flex items-center space-x-4 p-4 bg-muted rounded-lg"
                        data-testid={`activity-${index}`}
                      >
                        <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                          <DollarSign className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">
                            {transaction.type === "add_funds" ? "User added funds" : 
                             transaction.type === "tournament_entry" ? "Tournament entry" :
                             "Transaction"}
                          </h4>
                          <p className="text-muted-foreground text-sm">
                            ₹{Math.abs(parseFloat(transaction.amount)).toFixed(2)} - {transaction.status}
                          </p>
                        </div>
                        <span className="text-muted-foreground text-sm">
                          {new Date(transaction.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Activity className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No recent activities</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Live Tournaments */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/admin/tournaments">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    data-testid="quick-action-tournaments"
                  >
                    <Trophy className="w-4 h-4 mr-2 text-primary" />
                    Manage Tournaments
                  </Button>
                </Link>
                <Link href="/admin/users">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    data-testid="quick-action-users"
                  >
                    <Users className="w-4 h-4 mr-2 text-accent" />
                    User Management
                  </Button>
                </Link>
                <Link href="/admin/transactions">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    data-testid="quick-action-transactions"
                  >
                    <DollarSign className="w-4 h-4 mr-2 text-yellow-500" />
                    View Transactions
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Live Tournaments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Live Tournaments
                </CardTitle>
              </CardHeader>
              <CardContent>
                {liveTournaments.length > 0 ? (
                  <div className="space-y-3">
                    {liveTournaments.slice(0, 3).map((tournament: any) => (
                      <div 
                        key={tournament.id}
                        className="p-3 border rounded-lg"
                        data-testid={`live-tournament-${tournament.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-sm">{tournament.name}</h4>
                          <Badge className="bg-green-500/20 text-green-400">Live</Badge>
                        </div>
                        <p className="text-muted-foreground text-xs mt-1">
                          Prize: ₹{tournament.prizePool}
                        </p>
                      </div>
                    ))}
                    {liveTournaments.length > 3 && (
                      <Link href="/admin/tournaments">
                        <Button variant="ghost" size="sm" className="w-full">
                          View All Live Tournaments
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <AlertCircle className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground text-sm">No live tournaments</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* System Status */}
            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Payment Gateway</span>
                  <Badge className="bg-green-500/20 text-green-400">Online</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Database</span>
                  <Badge className="bg-green-500/20 text-green-400">Healthy</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">API Status</span>
                  <Badge className="bg-green-500/20 text-green-400">Operational</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
