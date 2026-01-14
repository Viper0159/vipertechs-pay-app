import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { usePhoneNumber } from "@/hooks/usePhoneNumber";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function SendPayment() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const phone = usePhoneNumber();
  const [amount, setAmount] = useState("");
  const [contextData, setContextData] = useState("");
  const [network, setNetwork] = useState<"mpesa" | "airtel" | "">("")
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);

  // Auto-detect network when phone number changes
  useEffect(() => {
    if (phone.network && phone.network !== "unknown") {
      setNetwork(phone.network);
    }
  }, [phone.network]);

  const initiatePaymentMutation = trpc.payment.initiate.useMutation({
    onSuccess: (data) => {
      setSuccessData(data);
      setShowSuccess(true);
      toast.success("Payment request sent successfully!");
      // Reset form
      phone.reset();
      setAmount("");
      setContextData("");
      setNetwork("");
      // Redirect to transactions after 3 seconds
      setTimeout(() => {
        setLocation("/transactions");
      }, 3000);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send payment request");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!phone.isValid) {
      toast.error(phone.error || "Invalid phone number");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    if (!contextData.trim()) {
      toast.error("Payment context is required");
      return;
    }

    initiatePaymentMutation.mutate({
      phoneNumber: phone.normalized,
      amount: parseFloat(amount),
      contextData,
      network: (network || phone.network) as "mpesa" | "airtel" | undefined,
    });
  };

  if (showSuccess && successData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <CardTitle>Payment Request Sent!</CardTitle>
              <CardDescription>Your payment request has been successfully sent</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Phone Number:</span>
                  <span className="font-medium">{phone.formatted}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Amount:</span>
                  <span className="font-medium">KES {parseFloat(amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Network:</span>
                  <span className="font-medium">{phone.networkName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Request ID:</span>
                  <span className="font-mono text-xs">{successData.requestId}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Redirecting to transactions in a moment...
              </p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Send Payment Request</h1>
          <p className="text-muted-foreground mt-2">
            Send a payment request to a customer via M-Pesa or Airtel Money
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Payment Details</CardTitle>
            <CardDescription>Fill in the customer information and payment details</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Phone Number */}
              <div className="space-y-2">
                <Label htmlFor="phone">Customer Phone Number *</Label>
                <div className="space-y-1">
                  <Input
                    id="phone"
                    placeholder="e.g., 0712345678 or +254712345678"
                    value={phone.rawPhone}
                    onChange={(e) => phone.handleChange(e.target.value)}
                    onBlur={phone.handleBlur}
                    disabled={initiatePaymentMutation.isPending}
                    className={phone.error ? "border-red-500" : ""}
                  />
                  {phone.rawPhone && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Formatted: {phone.formatted}</span>
                      {phone.isValid && (
                        <span className="text-green-600 font-medium">{phone.networkName}</span>
                      )}
                    </div>
                  )}
                </div>
                {phone.error && <p className="text-xs text-red-500">{phone.error}</p>}
                {!phone.error && (
                  <p className="text-xs text-muted-foreground">
                    Enter a valid Kenyan phone number (M-Pesa: 07xx, Airtel: 06xx)
                  </p>
                )}
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (KES) *</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="e.g., 1000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="0.01"
                  disabled={initiatePaymentMutation.isPending}
                />
                <p className="text-xs text-muted-foreground">Enter the payment amount in Kenyan Shillings</p>
              </div>

              {/* Network Selection */}
              <div className="space-y-2">
                <Label htmlFor="network">Payment Network</Label>
                <Select value={network || phone.network || "mpesa"} onValueChange={(value) => setNetwork(value as "mpesa" | "airtel" | "")}>
                  <SelectTrigger id="network" disabled={initiatePaymentMutation.isPending}>
                    <SelectValue placeholder="Auto-detect or select network" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mpesa">M-Pesa (Safaricom)</SelectItem>
                    <SelectItem value="airtel">Airtel Money</SelectItem>
                  </SelectContent>
                </Select>
                {phone.isValid && phone.network !== "unknown" && (
                  <p className="text-xs text-green-600 font-medium">
                    ✓ Auto-detected: {phone.networkName}
                  </p>
                )}
                {!phone.isValid && phone.rawPhone && (
                  <p className="text-xs text-yellow-600">
                    Network will be detected once valid number is entered
                  </p>
                )}
              </div>

              {/* Context Data */}
              <div className="space-y-2">
                <Label htmlFor="context">Payment Description *</Label>
                <Textarea
                  id="context"
                  placeholder="e.g., Invoice #123, Product order, Service payment"
                  value={contextData}
                  onChange={(e) => setContextData(e.target.value)}
                  disabled={initiatePaymentMutation.isPending}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Describe what the payment is for (will be shown to customer)
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={initiatePaymentMutation.isPending || !phone.isValid}
                  className="flex-1"
                >
                  {initiatePaymentMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : !phone.isValid ? (
                    "Enter valid phone number"
                  ) : (
                    "Send Payment Request"
                  )}
                </Button>
              </div>

              {/* Error Display */}
              {initiatePaymentMutation.isError && (
                <div className="flex gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-red-900">Error</p>
                    <p className="text-sm text-red-700">{initiatePaymentMutation.error.message}</p>
                  </div>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-base text-blue-900">How it works</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-800 space-y-2">
            <p>
              1. Enter the customer's phone number and payment amount
            </p>
            <p>
              2. Describe what the payment is for
            </p>
            <p>
              3. Click "Send Payment Request" to initiate the payment
            </p>
            <p>
              4. The customer will receive a prompt on their phone to complete the payment
            </p>
            <p>
              5. You'll be notified when the payment is confirmed
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
