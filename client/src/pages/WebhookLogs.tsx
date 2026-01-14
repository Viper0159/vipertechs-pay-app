import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronDown, Copy, Check, RefreshCw } from "lucide-react";

// Mock webhook logs data
const mockWebhookLogs = [
  {
    id: 1,
    event: "payment.success",
    status: "delivered",
    statusCode: 200,
    timestamp: new Date(Date.now() - 2 * 60000),
    payload: {
      transactionId: "TXN-001",
      amount: 1000,
      phoneNumber: "+254712345678",
      network: "mpesa",
      status: "success",
    },
    response: '{"success": true, "processed": true}',
    attempts: 1,
  },
  {
    id: 2,
    event: "payment.pending",
    status: "delivered",
    statusCode: 200,
    timestamp: new Date(Date.now() - 5 * 60000),
    payload: {
      transactionId: "TXN-001",
      amount: 1000,
      phoneNumber: "+254712345678",
      network: "mpesa",
      status: "pending",
    },
    response: '{"success": true, "processed": true}',
    attempts: 1,
  },
  {
    id: 3,
    event: "payment.failed",
    status: "failed",
    statusCode: 500,
    timestamp: new Date(Date.now() - 15 * 60000),
    payload: {
      transactionId: "TXN-002",
      amount: 500,
      phoneNumber: "+254601234567",
      network: "airtel",
      status: "failed",
      reason: "Insufficient funds",
    },
    response: "Internal Server Error",
    attempts: 3,
  },
];

export default function WebhookLogs() {
  const { user } = useAuth();
  const [filterEvent, setFilterEvent] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [expandedLog, setExpandedLog] = useState<number | null>(null);
  const [copiedPayload, setCopiedPayload] = useState<number | null>(null);

  const filteredLogs = mockWebhookLogs.filter((log) => {
    const matchesEvent = !filterEvent || log.event === filterEvent;
    const matchesStatus = !filterStatus || log.status === filterStatus;
    return matchesEvent && matchesStatus;
  });

  const handleCopyPayload = (logId: number, payload: any) => {
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedPayload(logId);
    setTimeout(() => setCopiedPayload(null), 2000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getEventColor = (event: string) => {
    switch (event) {
      case "payment.success":
        return "bg-green-50 border-green-200";
      case "payment.failed":
        return "bg-red-50 border-red-200";
      case "payment.pending":
        return "bg-yellow-50 border-yellow-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Webhook Logs</h1>
            <p className="text-muted-foreground mt-2">Monitor and debug webhook deliveries</p>
          </div>
          <Button className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Event Type</label>
                <Select value={filterEvent} onValueChange={setFilterEvent}>
                  <SelectTrigger>
                    <SelectValue placeholder="All events" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All events</SelectItem>
                    <SelectItem value="payment.success">payment.success</SelectItem>
                    <SelectItem value="payment.failed">payment.failed</SelectItem>
                    <SelectItem value="payment.pending">payment.pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All statuses</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Logs List */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Webhook Events</CardTitle>
            <CardDescription>
              {filteredLogs.length} event{filteredLogs.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`border rounded-lg transition ${getEventColor(log.event)}`}
                  >
                    {/* Log Header */}
                    <button
                      onClick={() =>
                        setExpandedLog(expandedLog === log.id ? null : log.id)
                      }
                      className="w-full p-4 flex items-center justify-between hover:bg-black/5 transition"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <ChevronDown
                          className={`w-4 h-4 transition ${
                            expandedLog === log.id ? "rotate-180" : ""
                          }`}
                        />
                        <div className="text-left flex-1">
                          <p className="font-medium text-sm">{log.event}</p>
                          <p className="text-xs text-muted-foreground">
                            {log.timestamp.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusColor(log.status)}>
                          {log.status === "delivered"
                            ? "✓ Delivered"
                            : log.status === "failed"
                            ? "✗ Failed"
                            : "⏳ Pending"}
                        </Badge>
                        <span className="text-xs font-mono text-muted-foreground">
                          {log.statusCode}
                        </span>
                      </div>
                    </button>

                    {/* Log Details */}
                    {expandedLog === log.id && (
                      <div className="border-t p-4 space-y-4 bg-black/2">
                        {/* Payload */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm">Payload</p>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleCopyPayload(log.id, log.payload)
                              }
                              className="gap-2"
                            >
                              {copiedPayload === log.id ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  Copy
                                </>
                              )}
                            </Button>
                          </div>
                          <pre className="bg-slate-900 text-slate-50 p-3 rounded text-xs overflow-x-auto">
                            {JSON.stringify(log.payload, null, 2)}
                          </pre>
                        </div>

                        {/* Response */}
                        <div className="space-y-2">
                          <p className="font-medium text-sm">Response</p>
                          <pre className="bg-slate-900 text-slate-50 p-3 rounded text-xs overflow-x-auto">
                            {log.response}
                          </pre>
                        </div>

                        {/* Metadata */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground text-xs">Attempts</p>
                            <p className="font-medium">{log.attempts}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground text-xs">Status Code</p>
                            <p className="font-medium">{log.statusCode}</p>
                          </div>
                        </div>

                        {/* Retry Button */}
                        {log.status === "failed" && (
                          <Button size="sm" variant="outline" className="w-full">
                            Retry Delivery
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No webhook events found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Test Webhook */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-base text-blue-900">Test Webhook</CardTitle>
            <CardDescription className="text-blue-700">
              Send a test webhook event to verify your endpoint is working
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="success" className="space-y-4">
              <TabsList>
                <TabsTrigger value="success">Success</TabsTrigger>
                <TabsTrigger value="failed">Failed</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
              </TabsList>

              <TabsContent value="success">
                <Button className="w-full">Send Test Success Event</Button>
              </TabsContent>

              <TabsContent value="failed">
                <Button className="w-full">Send Test Failed Event</Button>
              </TabsContent>

              <TabsContent value="pending">
                <Button className="w-full">Send Test Pending Event</Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
