import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  DollarSign, 
  Search, 
  Filter, 
  Eye,
  Download,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  Trophy
} from "lucide-react";
import { Redirect } from "wouter";

export default function TransactionsManagement() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  // Redirect non-admin users
  if (user?.role !== "admin") {
    return <Redirect to="/" />;
  }

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/admin/transactions"],
    enabled: !!user && user.role === "admin",
  });

  const { data: adminStats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: !!user && user.role === "admin",
  });

  const filteredTransactions = transactions?.filter((transaction: any) => {
    const matchesSearch = 
      transaction.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.userId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === "all" || transaction.type === typeFilter;
    const matchesStatus = statusFilter === "all" || transaction.status === statusFilter;
    
    // Date filtering logic
    const transactionDate = new Date(transaction.createdAt);
    const now = new Date();
    let matchesDate = true;
    
    if (dateFilter === "today") {
      matchesDate = transactionDate.toDateString() === now.toDateString();
    } else if (dateFilter === "week") {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchesDate = transactionDate >= weekAgo;
    } else if (dateFilter === "month") {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      matchesDate = transactionDate >= monthAgo;
    }
    
    return matchesSearch && matchesType && matchesStatus && matchesDate;
  }) || [];

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "add_funds":
        return <ArrowDownLeft className="w-4 h-4 text-green-500" />;
      case "withdraw":
        return <ArrowUpRight className="w-4 h-4 text-red-500" />;
      case "tournament_entry":
        return <Trophy className="w-4 h-4 text-blue-500" />;
      case "prize_payout":
        return <TrendingUp className="w-4 h-4 text-yellow-500" />;
      default:
        return <DollarSign className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500/20 text-green-400"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/20 text-yellow-400"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "failed":
        return <Badge className="bg-red-500/20 text-red-400"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      case "cancelled":
        return <Badge className="bg-gray-500/20 text-gray-400"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatTransactionType = (type: string) => {
    switch (type) {
      case "add_funds":
        return "Add Funds";
      case "tournament_entry":
        return "Tournament Entry";
      case "prize_payout":
        return "Prize Payout";
      case "withdraw":
        return "Withdrawal";
      default:
        return type.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const calculateStats = () => {
    if (!transactions) return { totalVolume: 0, completedTransactions: 0, pendingTransactions: 0, failedTransactions: 0 };
    
    const completed = transactions.filter((t: any) => t.status === "completed");
    const pending = transactions.filter((t: any) => t.status === "pending");
    const failed = transactions.filter((t: any) => t.status === "failed");
    
    const totalVolume = completed.reduce((sum: number, t: any) => sum + Math.abs(parseFloat(t.amount)), 0);
    
    return {
      totalVolume,
      completedTransactions: completed.length,
      pendingTransactions: pending.length,
      failedTransactions: failed.length,
    };
  };

  const stats = calculateStats();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Transaction Management</h1>
            <p className="text-muted-foreground">
              Monitor and manage all platform transactions
            </p>
          </div>
          <div className="flex space-x-4">
            <Button variant="outline" data-testid="button-export-transactions">
              <Download className="w-4 h-4 mr-2" />
              Export Transactions
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Total Volume</p>
                  <p className="text-3xl font-bold" data-testid="stat-total-volume">
                    ₹{stats.totalVolume.toLocaleString()}
                  </p>
                  <p className="text-green-500 text-xs flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +12% from last month
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Completed</p>
                  <p className="text-3xl font-bold" data-testid="stat-completed-transactions">
                    {stats.completedTransactions}
                  </p>
                  <p className="text-green-500 text-xs flex items-center mt-1">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Success rate: 95%
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Pending</p>
                  <p className="text-3xl font-bold" data-testid="stat-pending-transactions">
                    {stats.pendingTransactions}
                  </p>
                  <p className="text-yellow-500 text-xs flex items-center mt-1">
                    <Clock className="w-3 h-3 mr-1" />
                    Requires attention
                  </p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Failed</p>
                  <p className="text-3xl font-bold" data-testid="stat-failed-transactions">
                    {stats.failedTransactions}
                  </p>
                  <p className="text-red-500 text-xs flex items-center mt-1">
                    <XCircle className="w-3 h-3 mr-1" />
                    Need review
                  </p>
                </div>
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search by transaction ID, user ID, or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="search-transactions"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-48" data-testid="filter-type">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="add_funds">Add Funds</SelectItem>
                  <SelectItem value="withdraw">Withdrawal</SelectItem>
                  <SelectItem value="tournament_entry">Tournament Entry</SelectItem>
                  <SelectItem value="prize_payout">Prize Payout</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48" data-testid="filter-status">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-48" data-testid="filter-date">
                  <SelectValue placeholder="Filter by date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Transactions Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              All Transactions ({filteredTransactions.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                ))}
              </div>
            ) : filteredTransactions.length > 0 ? (
              <div className="space-y-4">
                {filteredTransactions.map((transaction: any) => (
                  <div 
                    key={transaction.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`transaction-row-${transaction.id}`}
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                        {getTransactionIcon(transaction.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-1">
                          <h3 className="font-semibold">
                            {formatTransactionType(transaction.type)}
                          </h3>
                          {getStatusBadge(transaction.status)}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>ID: {transaction.id.slice(0, 8)}...</span>
                          <span>User: {transaction.userId?.slice(0, 8)}...</span>
                          <span>{new Date(transaction.createdAt).toLocaleDateString()} {new Date(transaction.createdAt).toLocaleTimeString()}</span>
                        </div>
                        {transaction.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {transaction.description}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-semibold ${
                          transaction.type === "add_funds" || transaction.type === "prize_payout" 
                            ? "text-green-500" 
                            : "text-red-500"
                        }`}>
                          {transaction.type === "add_funds" || transaction.type === "prize_payout" ? "+" : "-"}
                          ₹{Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                        </div>
                        {transaction.stripePaymentIntentId && (
                          <div className="text-xs text-muted-foreground">
                            Stripe: {transaction.stripePaymentIntentId.slice(0, 10)}...
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" data-testid={`view-transaction-${transaction.id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl" data-testid={`transaction-details-${transaction.id}`}>
                          <DialogHeader>
                            <DialogTitle>Transaction Details</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-semibold mb-2">Transaction Information</h4>
                                <div className="space-y-2 text-sm">
                                  <div><strong>ID:</strong> {transaction.id}</div>
                                  <div><strong>Type:</strong> {formatTransactionType(transaction.type)}</div>
                                  <div><strong>Amount:</strong> ₹{Math.abs(parseFloat(transaction.amount)).toFixed(2)}</div>
                                  <div><strong>Status:</strong> {transaction.status}</div>
                                  <div><strong>Date:</strong> {new Date(transaction.createdAt).toLocaleString()}</div>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-2">Additional Details</h4>
                                <div className="space-y-2 text-sm">
                                  <div><strong>User ID:</strong> {transaction.userId}</div>
                                  {transaction.stripePaymentIntentId && (
                                    <div><strong>Stripe Payment ID:</strong> {transaction.stripePaymentIntentId}</div>
                                  )}
                                  {transaction.description && (
                                    <div><strong>Description:</strong> {transaction.description}</div>
                                  )}
                                  {transaction.metadata && (
                                    <div><strong>Metadata:</strong> {JSON.stringify(transaction.metadata)}</div>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            {transaction.status === "pending" && transaction.type === "withdraw" && (
                              <div className="flex space-x-2 pt-4 border-t">
                                <Button 
                                  size="sm" 
                                  className="bg-green-500 hover:bg-green-600"
                                  data-testid={`approve-transaction-${transaction.id}`}
                                >
                                  Approve Withdrawal
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  data-testid={`reject-transaction-${transaction.id}`}
                                >
                                  Reject Withdrawal
                                </Button>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <DollarSign className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No transactions found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || typeFilter !== "all" || statusFilter !== "all" || dateFilter !== "all"
                    ? "Try adjusting your search or filters" 
                    : "No transactions have been processed yet"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
