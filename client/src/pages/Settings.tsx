import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Copy, Check, AlertCircle, Zap } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [copiedApiKey, setCopiedApiKey] = useState(false);

  // Generate webhook URL (in production, this would come from the backend)
  const webhookUrl = `https://${window.location.hostname}/api/webhook/payment`;
  const apiKey = `sk_live_${user?.id}_${Date.now()}`;

  const handleCopyWebhook = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedWebhook(true);
    toast.success("Webhook URL copied!");
    setTimeout(() => setCopiedWebhook(false), 2000);
  };

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedApiKey(true);
    toast.success("API Key copied!");
    setTimeout(() => setCopiedApiKey(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your account and integration settings</p>
        </div>

        <Tabs defaultValue="webhooks" className="space-y-4">
          <TabsList>
            <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
            <TabsTrigger value="api">API Keys</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Webhooks Tab */}
          <TabsContent value="webhooks" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Webhook Configuration</CardTitle>
                <CardDescription>
                  Configure how VIPERTECHS sends payment notifications to your system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Webhook URL */}
                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <div className="flex gap-2">
                    <Input value={webhookUrl} readOnly className="font-mono text-sm" />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopyWebhook}
                      className="gap-2"
                    >
                      {copiedWebhook ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This is the URL where we send payment confirmation webhooks
                  </p>
                </div>

                {/* Webhook Events */}
                <div className="space-y-3">
                  <Label>Webhook Events</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">payment.success</p>
                        <p className="text-xs text-muted-foreground">Sent when a payment is confirmed</p>
                      </div>
                      <Badge>Active</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">payment.failed</p>
                        <p className="text-xs text-muted-foreground">Sent when a payment fails</p>
                      </div>
                      <Badge>Active</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">payment.pending</p>
                        <p className="text-xs text-muted-foreground">Sent when a payment is initiated</p>
                      </div>
                      <Badge>Active</Badge>
                    </div>
                  </div>
                </div>

                {/* Test Webhook */}
                <div className="space-y-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex gap-2">
                    <Zap className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm text-blue-900">Test Webhook</p>
                      <p className="text-xs text-blue-700 mt-1">
                        Send a test webhook event to verify your endpoint is working correctly
                      </p>
                      <Button size="sm" className="mt-3" variant="outline">
                        Send Test Event
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Webhook Logs */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Recent Webhook Events</Label>
                    <Button size="sm" variant="outline">
                      View All Logs
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    <div className="p-3 border rounded-lg text-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs">payment.success</span>
                        <Badge variant="outline" className="bg-green-50">
                          ✓ Delivered
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-xs">2 minutes ago</p>
                    </div>
                    <div className="p-3 border rounded-lg text-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs">payment.pending</span>
                        <Badge variant="outline" className="bg-yellow-50">
                          ✓ Delivered
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-xs">5 minutes ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* API Keys Tab */}
          <TabsContent value="api" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>
                  Use these keys to integrate VIPERTECHS with your application
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Live API Key */}
                <div className="space-y-2">
                  <Label>Live API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      value={apiKey}
                      readOnly
                      type="password"
                      className="font-mono text-sm"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopyApiKey}
                      className="gap-2"
                    >
                      {copiedApiKey ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Keep this key secret. Use it to authenticate API requests from your backend.
                  </p>
                </div>

                {/* API Documentation */}
                <div className="space-y-2 p-4 bg-slate-50 border rounded-lg">
                  <p className="font-medium text-sm">API Documentation</p>
                  <p className="text-xs text-muted-foreground mb-3">
                    Learn how to integrate VIPERTECHS payment API into your application
                  </p>
                  <Button size="sm" variant="outline">
                    View Documentation
                  </Button>
                </div>

                {/* API Endpoints */}
                <div className="space-y-3">
                  <Label>Available Endpoints</Label>
                  <div className="space-y-2">
                    <div className="p-3 border rounded-lg font-mono text-xs space-y-1">
                      <p className="text-blue-600">POST /api/payments/initiate</p>
                      <p className="text-muted-foreground">Initiate a new payment request</p>
                    </div>
                    <div className="p-3 border rounded-lg font-mono text-xs space-y-1">
                      <p className="text-blue-600">GET /api/payments/list</p>
                      <p className="text-muted-foreground">List all payment requests</p>
                    </div>
                    <div className="p-3 border rounded-lg font-mono text-xs space-y-1">
                      <p className="text-blue-600">GET /api/payments/:id</p>
                      <p className="text-muted-foreground">Get payment request details</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Account Profile</CardTitle>
                <CardDescription>Manage your account information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Profile Info */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input value={user?.name || ""} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input value={user?.email || ""} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Type</Label>
                    <Input value={user?.role === "admin" ? "Administrator" : "Merchant"} readOnly />
                  </div>
                  <div className="space-y-2">
                    <Label>Merchant ID</Label>
                    <Input value={`VIPER-${user?.id}`} readOnly className="font-mono" />
                  </div>
                </div>

                {/* Account Status */}
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex gap-2">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm text-green-900">Account Active</p>
                      <p className="text-xs text-green-700 mt-1">Your account is verified and active</p>
                    </div>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="space-y-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-medium text-sm text-red-900">Danger Zone</p>
                      <p className="text-xs text-red-700 mt-1">
                        Irreversible actions that may affect your account
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="destructive" className="w-full">
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
