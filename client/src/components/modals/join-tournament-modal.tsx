import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wallet, CreditCard, Smartphone, Loader2 } from "lucide-react";

interface JoinTournamentModalProps {
  tournament: {
    id: string;
    name: string;
    entryFee: string;
    prizePool: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

export function JoinTournamentModal({ tournament, isOpen, onClose }: JoinTournamentModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [paymentMethod, setPaymentMethod] = useState("wallet");
  const [selectedTeam, setSelectedTeam] = useState<string>("");

  const { data: teams } = useQuery({
    queryKey: ["/api/teams"],
    enabled: !!user && isOpen,
  });

  const joinMutation = useMutation({
    mutationFn: async () => {
      if (!selectedTeam) {
        throw new Error("Please select a team");
      }

      if (paymentMethod === "wallet") {
        const res = await apiRequest("POST", `/api/tournaments/${tournament.id}/join`, {
          teamId: selectedTeam,
        });
        return res.json();
      } else {
        // Handle Stripe payment
        const res = await apiRequest("POST", "/api/create-payment-intent", {
          amount: parseFloat(tournament.entryFee),
        });
        const { clientSecret } = await res.json();
        // In a real implementation, you would redirect to Stripe checkout
        throw new Error("Payment gateway integration needed");
      }
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: `You have joined ${tournament.name}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to join tournament",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const userBalance = parseFloat(user?.walletBalance || "0");
  const entryFee = parseFloat(tournament.entryFee);
  const hasInsufficientFunds = userBalance < entryFee;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="join-tournament-modal">
        <DialogHeader>
          <DialogTitle>Join Tournament</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Tournament Info */}
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-2" data-testid="modal-tournament-name">
              {tournament.name}
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Entry Fee</span>
                <span className="font-semibold text-primary" data-testid="modal-entry-fee">
                  ₹{tournament.entryFee}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Prize Pool</span>
                <span className="font-semibold text-yellow-500" data-testid="modal-prize-pool">
                  ₹{tournament.prizePool}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Your Balance</span>
                <span className={`font-semibold ${hasInsufficientFunds ? "text-destructive" : ""}`} data-testid="modal-user-balance">
                  ₹{userBalance.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Team Selection */}
          <div className="space-y-3">
            <h4 className="font-semibold">Select Team</h4>
            <Select value={selectedTeam} onValueChange={setSelectedTeam}>
              <SelectTrigger data-testid="select-team">
                <SelectValue placeholder="Choose your team" />
              </SelectTrigger>
              <SelectContent>
                {teams?.map((team: any) => (
                  <SelectItem key={team.id} value={team.id} data-testid={`team-option-${team.id}`}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {teams?.length === 0 && (
              <p className="text-sm text-muted-foreground">
                You need to create a team first to join tournaments.
              </p>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-3">
            <h4 className="font-semibold">Payment Method</h4>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                <RadioGroupItem value="wallet" id="wallet" data-testid="payment-wallet" />
                <Label htmlFor="wallet" className="flex items-center space-x-2 cursor-pointer flex-1">
                  <Wallet className="w-4 h-4 text-primary" />
                  <span>Use Wallet Balance</span>
                  {hasInsufficientFunds && (
                    <Badge variant="destructive" className="text-xs">Insufficient</Badge>
                  )}
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border border-border rounded-lg opacity-50">
                <RadioGroupItem value="stripe" id="stripe" disabled data-testid="payment-stripe" />
                <Label htmlFor="stripe" className="flex items-center space-x-2 cursor-pointer">
                  <CreditCard className="w-4 h-4 text-blue-500" />
                  <span>Credit/Debit Card</span>
                  <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border border-border rounded-lg opacity-50">
                <RadioGroupItem value="upi" id="upi" disabled data-testid="payment-upi" />
                <Label htmlFor="upi" className="flex items-center space-x-2 cursor-pointer">
                  <Smartphone className="w-4 h-4 text-green-500" />
                  <span>UPI Payment</span>
                  <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <Button
              onClick={() => joinMutation.mutate()}
              disabled={
                joinMutation.isPending ||
                !selectedTeam ||
                (paymentMethod === "wallet" && hasInsufficientFunds) ||
                teams?.length === 0
              }
              className="flex-1 bg-gradient-to-r from-primary to-accent"
              data-testid="button-confirm-join"
            >
              {joinMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Join Tournament
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              data-testid="button-cancel-join"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
