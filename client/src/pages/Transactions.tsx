import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { useTransactionPolling } from "@/hooks/useTransactionPolling";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Search, Filter } from "lucide-react";
import { Link } from "wouter";

export default function Transactions() {
  const { user } = useAuth();
  const [searchPhone, setSearchPhone] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterNetwork, setFilterNetwork] = useState<string>("");
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const { transactions, isPolling, refetch } = useTransactionPolling({
    enabled: true,
    interval: 5000, // Poll every 5 seconds
    onStatusChange: (oldStatus, newStatus) => {
      setLastUpdate(new Date());
      if (newStatus === "success") {
        toast.success("Payment confirmed!");
      } else if (newStatus === "failed") {
        toast.error("Payment failed");
      }
    },
  });

  // Filter transactions based on search and filters
  const filteredTransactions = transactions?.filter((tx) => {
    const matchesPhone = tx.phoneNumber.includes(searchPhone);
    const matchesStatus = !filterStatus || tx.status === filterStatus;
    const matchesNetwork = !filterNetwork || tx.network === filterNetwork;
    return matchesPhone && matchesStatus && matchesNetwork;
  }) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getNetworkBadge = (network: string) => {
    switch (network) {
      case "mpesa":
        return "M-Pesa";
      case "airtel":
        return "Airtel Money";
      default:
        return network;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Transaction History</h1>
            <p className="text-muted-foreground mt-2">View all your payment requests and their status</p>
          </div>
          <Link href="/send-payment">
            <Button>Send New Request</Button>
          </Link>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Search by Phone</label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="0712345678"
                    value={searchPhone}
                    onChange={(e) => setSearchPhone(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Network Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Network</label>
                <Select value={filterNetwork} onValueChange={setFilterNetwork}>
                  <SelectTrigger>
                    <SelectValue placeholder="All networks" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All networks</SelectItem>
                    <SelectItem value="mpesa">M-Pesa</SelectItem>
                    <SelectItem value="airtel">Airtel Money</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Transactions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Requests</CardTitle>
            <CardDescription>
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!transactions ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Date</th>
                      <th className="text-left py-3 px-4 font-medium">Phone</th>
                      <th className="text-left py-3 px-4 font-medium">Amount</th>
                      <th className="text-left py-3 px-4 font-medium">Network</th>
                      <th className="text-left py-3 px-4 font-medium">Description</th>
                      <th className="text-left py-3 px-4 font-medium">Status</th>
                      <th className="text-left py-3 px-4 font-medium">Reference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="border-b hover:bg-muted/50 transition">
                        <td className="py-3 px-4">
                          {new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString()}
                        </td>
                        <td className="py-3 px-4 font-mono">{tx.phoneNumber}</td>
                        <td className="py-3 px-4 font-semibold">KES {(tx.amount / 100).toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <Badge variant="outline">{getNetworkBadge(tx.network)}</Badge>
                        </td>
                        <td className="py-3 px-4 max-w-xs truncate">{tx.transactionDesc}</td>
                        <td className="py-3 px-4">
                          <Badge className={getStatusColor(tx.status)}>
                            {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs">{tx.accountReference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No transactions found</p>
                <Link href="/send-payment">
                  <Button variant="link" className="mt-2">
                    Send your first payment request
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
