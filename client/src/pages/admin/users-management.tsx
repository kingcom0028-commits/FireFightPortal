import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Users, 
  Search, 
  Filter, 
  Edit, 
  Ban, 
  Eye,
  Mail,
  Calendar,
  Trophy,
  DollarSign,
  UserCheck,
  UserX
} from "lucide-react";
import { Redirect } from "wouter";

export default function UsersManagement() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  // Redirect non-admin users
  if (user?.role !== "admin") {
    return <Redirect to="/" />;
  }

  // For demo purposes, we'll show some sample data since the API doesn't return user lists
  const sampleUsers = [
    {
      id: "1",
      username: "gamer_pro",
      email: "gamer@example.com",
      gameId: "123456789",
      walletBalance: "2500.00",
      isActive: true,
      role: "user",
      createdAt: new Date().toISOString(),
      stats: { wins: 12, rank: 45, earnings: 8500 }
    },
    {
      id: "2", 
      username: "fire_master",
      email: "master@example.com",
      gameId: "987654321",
      walletBalance: "1200.00",
      isActive: true,
      role: "user",
      createdAt: new Date().toISOString(),
      stats: { wins: 8, rank: 78, earnings: 3200 }
    },
    {
      id: "3",
      username: "admin_user",
      email: "admin@firefight.com",
      gameId: null,
      walletBalance: "0.00",
      isActive: true,
      role: "admin",
      createdAt: new Date().toISOString(),
      stats: { wins: 0, rank: 0, earnings: 0 }
    }
  ];

  const filteredUsers = sampleUsers.filter((u) => {
    const matchesSearch = u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (u.gameId && u.gameId.includes(searchTerm));
    const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "active" && u.isActive) ||
                         (statusFilter === "inactive" && !u.isActive);
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesStatus && matchesRole;
  });

  const getInitials = (name: string) => {
    return name.split('_').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge className="bg-green-500/20 text-green-400">Active</Badge>
    ) : (
      <Badge className="bg-red-500/20 text-red-400">Inactive</Badge>
    );
  };

  const getRoleBadge = (role: string) => {
    return role === "admin" ? (
      <Badge className="bg-purple-500/20 text-purple-400">Admin</Badge>
    ) : (
      <Badge variant="secondary">User</Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">User Management</h1>
            <p className="text-muted-foreground">
              Manage users, view profiles, and monitor activity
            </p>
          </div>
          <div className="flex space-x-4">
            <Button variant="outline" data-testid="button-export-users">
              Export Users
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Total Users</p>
                  <p className="text-3xl font-bold" data-testid="stat-total-users">
                    {sampleUsers.length}
                  </p>
                </div>
                <Users className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Active Users</p>
                  <p className="text-3xl font-bold" data-testid="stat-active-users">
                    {sampleUsers.filter(u => u.isActive).length}
                  </p>
                </div>
                <UserCheck className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Admins</p>
                  <p className="text-3xl font-bold" data-testid="stat-admin-users">
                    {sampleUsers.filter(u => u.role === "admin").length}
                  </p>
                </div>
                <UserX className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Total Wallet Value</p>
                  <p className="text-3xl font-bold" data-testid="stat-total-wallet">
                    ₹{sampleUsers.reduce((sum, u) => sum + parseFloat(u.walletBalance), 0).toLocaleString()}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search by username, email, or Game ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="search-users"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48" data-testid="filter-status">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-48" data-testid="filter-role">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="user">Users</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              All Users ({filteredUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredUsers.length > 0 ? (
              <div className="space-y-4">
                {filteredUsers.map((userData) => (
                  <div 
                    key={userData.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`user-row-${userData.id}`}
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-gradient-to-r from-primary to-accent text-white">
                          {getInitials(userData.username)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-1">
                          <h3 className="font-semibold text-lg">{userData.username}</h3>
                          {getRoleBadge(userData.role)}
                          {getStatusBadge(userData.isActive)}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span className="flex items-center">
                            <Mail className="w-4 h-4 mr-1" />
                            {userData.email}
                          </span>
                          {userData.gameId && (
                            <span>Game ID: {userData.gameId}</span>
                          )}
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(userData.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold mb-1">
                          ₹{parseFloat(userData.walletBalance).toFixed(2)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {userData.stats.wins} wins • Rank #{userData.stats.rank}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" data-testid={`view-user-${userData.id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl" data-testid={`user-details-${userData.id}`}>
                          <DialogHeader>
                            <DialogTitle>User Details - {userData.username}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-semibold mb-2">Profile Information</h4>
                                <div className="space-y-2 text-sm">
                                  <div><strong>Username:</strong> {userData.username}</div>
                                  <div><strong>Email:</strong> {userData.email}</div>
                                  <div><strong>Game ID:</strong> {userData.gameId || "Not set"}</div>
                                  <div><strong>Role:</strong> {userData.role}</div>
                                  <div><strong>Status:</strong> {userData.isActive ? "Active" : "Inactive"}</div>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-2">Statistics</h4>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span>Tournament Wins:</span>
                                    <span>{userData.stats.wins}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Global Rank:</span>
                                    <span>#{userData.stats.rank}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Total Earnings:</span>
                                    <span>₹{userData.stats.earnings}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Wallet Balance:</span>
                                    <span>₹{userData.walletBalance}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button variant="ghost" size="sm" data-testid={`edit-user-${userData.id}`}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        disabled={userData.role === "admin"}
                        data-testid={`ban-user-${userData.id}`}
                      >
                        <Ban className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No users found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== "all" || roleFilter !== "all"
                    ? "Try adjusting your search or filters" 
                    : "No users have registered yet"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
