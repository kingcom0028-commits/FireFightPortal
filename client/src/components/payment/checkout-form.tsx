import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard } from "lucide-react";

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || "");

interface CheckoutFormProps {
  clientSecret: string;
  amount: number;
  onSuccess: () => void;
  onCancel: () => void;
}

function PaymentForm({ amount, onSuccess, onCancel }: { amount: number; onSuccess: () => void; onCancel: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const confirmPaymentMutation = useMutation({
    mutationFn: async (paymentIntentId: string) => {
      const res = await apiRequest("POST", "/api/confirm-payment", { paymentIntentId });
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Payment successful!",
        description: `₹${amount} has been added to your wallet`,
      });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Payment confirmation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin,
        },
        redirect: "if_required",
      });

      if (error) {
        toast({
          title: "Payment failed",
          description: error.message,
          variant: "destructive",
        });
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        // Confirm payment on backend
        confirmPaymentMutation.mutate(paymentIntent.id);
      }
    } catch (error) {
      toast({
        title: "Payment error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Complete Payment</h3>
          <p className="text-muted-foreground">
            You are about to add <span className="font-semibold text-primary">₹{amount}</span> to your wallet
          </p>
        </div>
        
        <div className="p-4 bg-muted rounded-lg">
          <PaymentElement 
            options={{
              layout: "tabs",
            }}
          />
        </div>
      </div>

      <div className="flex space-x-3">
        <Button
          type="submit"
          disabled={!stripe || isProcessing || confirmPaymentMutation.isPending}
          className="flex-1 bg-gradient-to-r from-primary to-accent"
          data-testid="button-confirm-payment"
        >
          {(isProcessing || confirmPaymentMutation.isPending) && (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          )}
          <CreditCard className="w-4 h-4 mr-2" />
          Pay ₹{amount}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isProcessing || confirmPaymentMutation.isPending}
          data-testid="button-cancel-payment"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function CheckoutForm({ clientSecret, amount, onSuccess, onCancel }: CheckoutFormProps) {
  if (!clientSecret) {
    return null;
  }

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-md" data-testid="checkout-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <CreditCard className="w-5 h-5 mr-2" />
            Payment
          </DialogTitle>
        </DialogHeader>
        
        <Elements 
          stripe={stripePromise} 
          options={{ 
            clientSecret,
            appearance: {
              theme: 'night',
              variables: {
                colorPrimary: 'hsl(200, 100%, 50%)',
                colorBackground: 'hsl(222, 84%, 6%)',
                colorText: 'hsl(210, 40%, 98%)',
                colorDanger: 'hsl(0, 84%, 60%)',
                borderRadius: '0.75rem',
              },
            },
          }}
        >
          <PaymentForm amount={amount} onSuccess={onSuccess} onCancel={onCancel} />
        </Elements>
      </DialogContent>
    </Dialog>
  );
}
