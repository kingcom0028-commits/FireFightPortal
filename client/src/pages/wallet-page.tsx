import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Wallet, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CreditCard,
  TrendingUp,
  DollarSign,
  Loader2
} from "lucide-react";
import { CheckoutForm } from "@/components/payment/checkout-form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function WalletPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [addAmount, setAddAmount] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [clientSecret, setClientSecret] = useState("");

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });

  const createPaymentIntentMutation = useMutation({
    mutationFn: async (amount: number) => {
      const res = await apiRequest("POST", "/api/create-payment-intent", { amount });
      return res.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
      setShowCheckout(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Payment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAddFunds = () => {
    const amount = parseFloat(addAmount);
    if (!amount || amount < 10) {
      toast({
        title: "Invalid amount",
        description: "Minimum amount is ₹10",
        variant: "destructive",
      });
      return;
    }
    createPaymentIntentMutation.mutate(amount);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "add_funds":
        return <ArrowDownLeft className="w-4 h-4 text-green-500" />;
      case "withdraw":
        return <ArrowUpRight className="w-4 h-4 text-red-500" />;
      case "tournament_entry":
        return <Wallet className="w-4 h-4 text-blue-500" />;
      case "prize_payout":
        return <TrendingUp className="w-4 h-4 text-yellow-500" />;
      default:
        return <DollarSign className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500/20 text-green-400">Completed</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/20 text-yellow-400">Pending</Badge>;
      case "failed":
        return <Badge className="bg-red-500/20 text-red-400">Failed</Badge>;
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

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Wallet Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Wallet</h1>
          <p className="text-muted-foreground text-lg">
            Manage your funds and view transaction history
          </p>
        </div>

        {/* Balance Card */}
        <Card className="mb-8 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
          <CardContent className="p-8">
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center">
                  <Wallet className="w-8 h-8 text-white" />
                </div>
              </div>
              <h2 className="text-sm text-muted-foreground mb-2">Available Balance</h2>
              <p className="text-5xl font-bold mb-6" data-testid="wallet-balance">
                ₹{parseFloat(user.walletBalance || "0").toFixed(2)}
              </p>
              <div className="flex justify-center space-x-4">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-primary to-accent"
                  data-testid="button-add-funds"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Funds
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  disabled
                  data-testid="button-withdraw"
                >
                  <ArrowUpRight className="w-5 h-5 mr-2" />
                  Withdraw (Coming Soon)
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="add-funds" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="add-funds" data-testid="tab-add-funds">Add Funds</TabsTrigger>
            <TabsTrigger value="transactions" data-testid="tab-transactions">Transaction History</TabsTrigger>
          </TabsList>

          <TabsContent value="add-funds" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Add Funds Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="w-5 h-5 mr-2" />
                    Add Funds
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (₹)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter amount"
                      value={addAmount}
                      onChange={(e) => setAddAmount(e.target.value)}
                      min="10"
                      data-testid="input-add-amount"
                    />
                    <p className="text-sm text-muted-foreground">
                      Minimum amount: ₹10
                    </p>
                  </div>

                  {/* Quick Amount Buttons */}
                  <div className="grid grid-cols-3 gap-2">
                    {[100, 500, 1000].map((amount) => (
                      <Button
                        key={amount}
                        variant="outline"
                        onClick={() => setAddAmount(amount.toString())}
                        className="text-sm"
                        data-testid={`quick-amount-${amount}`}
                      >
                        ₹{amount}
                      </Button>
                    ))}
                  </div>

                  <Button
                    onClick={handleAddFunds}
                    disabled={createPaymentIntentMutation.isPending || !addAmount}
                    className="w-full bg-gradient-to-r from-primary to-accent"
                    data-testid="button-proceed-payment"
                  >
                    {createPaymentIntentMutation.isPending && (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    )}
                    Proceed to Payment
                  </Button>
                </CardContent>
              </Card>

              {/* Payment Methods */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CreditCard className="w-6 h-6 text-blue-500" />
                        <span className="font-medium">Credit/Debit Card</span>
                      </div>
                      <Badge>Stripe</Badge>
                    </div>
                    <div className="flex items-center justify-between p-4 border rounded-lg opacity-50">
                      <div className="flex items-center space-x-3">
                        <Wallet className="w-6 h-6 text-green-500" />
                        <span className="font-medium">UPI Payment</span>
                      </div>
                      <Badge variant="secondary">Coming Soon</Badge>
                    </div>
                    <div className="flex items-center justify-between p-4 border rounded-lg opacity-50">
                      <div className="flex items-center space-x-3">
                        <DollarSign className="w-6 h-6 text-purple-500" />
                        <span className="font-medium">Net Banking</span>
                      </div>
                      <Badge variant="secondary">Coming Soon</Badge>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-2">Security Features</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• SSL encrypted transactions</li>
                      <li>• PCI DSS compliant payment processing</li>
                      <li>• Instant fund credit</li>
                      <li>• 24/7 transaction monitoring</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                    ))}
                  </div>
                ) : transactions && transactions.length > 0 ? (
                  <div className="space-y-4">
                    {transactions.map((transaction: any) => (
                      <div 
                        key={transaction.id} 
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                        data-testid={`transaction-${transaction.id}`}
                      >
                        <div className="flex items-center space-x-4">
                          {getTransactionIcon(transaction.type)}
                          <div>
                            <h4 className="font-semibold">
                              {formatTransactionType(transaction.type)}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {transaction.description || new Date(transaction.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-semibold ${
                            transaction.type === "add_funds" || transaction.type === "prize_payout" 
                              ? "text-green-500" 
                              : "text-red-500"
                          }`}>
                            {transaction.type === "add_funds" || transaction.type === "prize_payout" ? "+" : "-"}
                            ₹{Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                          </div>
                          <div className="mt-1">
                            {getStatusBadge(transaction.status)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Wallet className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No transactions yet</h3>
                    <p className="text-muted-foreground">
                      Your transaction history will appear here
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Checkout Modal */}
      {showCheckout && clientSecret && (
        <CheckoutForm
          clientSecret={clientSecret}
          amount={parseFloat(addAmount)}
          onSuccess={() => {
            setShowCheckout(false);
            setAddAmount("");
            setClientSecret("");
            queryClient.invalidateQueries({ queryKey: ["/api/user"] });
            queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
          }}
          onCancel={() => {
            setShowCheckout(false);
            setClientSecret("");
          }}
        />
      )}
    </div>
  );
}
