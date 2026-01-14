import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, Check, Key, Code, Book, Zap } from "lucide-react";
import { toast } from "sonner";

export default function ApiDocs() {
  const [copied, setCopied] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("your_api_key_here");

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(null), 2000);
  };

  const curlExample = `curl -X POST https://api.vipertechs.com/v1/payments \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "phoneNumber": "+254712345678",
    "amount": 100,
    "contextData": "Payment for service",
    "network": "mpesa"
  }'`;

  const pythonExample = `import requests

url = "https://api.vipertechs.com/v1/payments"
headers = {
    "Authorization": f"Bearer ${apiKey}",
    "Content-Type": "application/json"
}
data = {
    "phoneNumber": "+254712345678",
    "amount": 100,
    "contextData": "Payment for service",
    "network": "mpesa"
}

response = requests.post(url, json=data, headers=headers)
print(response.json())`;

  const javascriptExample = `const response = await fetch('https://api.vipertechs.com/v1/payments', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer ${apiKey}\`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    phoneNumber: '+254712345678',
    amount: 100,
    contextData: 'Payment for service',
    network: 'mpesa'
  })
});

const data = await response.json();
console.log(data);`;

  const webhookExample = `{
  "event": "payment.success",
  "transactionId": "TXN-1234567890",
  "phoneNumber": "+254712345678",
  "amount": 100,
  "network": "mpesa",
  "status": "success",
  "timestamp": "2026-01-14T12:00:00Z",
  "metadata": {
    "accountReference": "TXN-1234567890",
    "mpesaReceiptNumber": "QAB1CD2EFG"
  }
}`;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">API Documentation</h1>
        <p className="text-muted-foreground mt-2">
          Complete API reference and integration guide for VIPERTECHS Payment Platform
        </p>
      </div>

      {/* Quick Start */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Quick Start
          </CardTitle>
          <CardDescription>Get started with the VIPERTECHS Payment API in minutes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-key">Your API Key</Label>
            <div className="flex gap-2">
              <Input
                id="api-key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your API key"
              />
              <Button variant="outline" size="icon">
                <Key className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Generate your API key in the Settings page
            </p>
          </div>

          <Alert>
            <Book className="h-4 w-4" />
            <AlertDescription>
              <strong>Base URL:</strong> https://api.vipertechs.com/v1
              <br />
              <strong>Authentication:</strong> Bearer token in Authorization header
              <br />
              <strong>Rate Limit:</strong> 100 requests per minute
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* API Endpoints */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            API Endpoints
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Initiate Payment */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge className="bg-green-600">POST</Badge>
              <code className="text-sm">/v1/payments</code>
            </div>
            <p className="text-sm text-muted-foreground">Initiate a payment request</p>

            <div className="space-y-2">
              <p className="text-sm font-semibold">Request Body:</p>
              <div className="bg-muted p-4 rounded-lg">
                <pre className="text-xs overflow-x-auto">
                  {JSON.stringify(
                    {
                      phoneNumber: "+254712345678",
                      amount: 100,
                      contextData: "Payment for service",
                      network: "mpesa",
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold">Response:</p>
              <div className="bg-muted p-4 rounded-lg">
                <pre className="text-xs overflow-x-auto">
                  {JSON.stringify(
                    {
                      success: true,
                      transactionId: "TXN-1234567890",
                      network: "mpesa",
                      message: "M-Pesa payment request sent",
                      requestId: "ws_CO_123456789",
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          </div>

          <hr />

          {/* Get Transaction Status */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-600">GET</Badge>
              <code className="text-sm">/v1/payments/:transactionId</code>
            </div>
            <p className="text-sm text-muted-foreground">Get payment transaction status</p>

            <div className="space-y-2">
              <p className="text-sm font-semibold">Response:</p>
              <div className="bg-muted p-4 rounded-lg">
                <pre className="text-xs overflow-x-auto">
                  {JSON.stringify(
                    {
                      transactionId: "TXN-1234567890",
                      phoneNumber: "+254712345678",
                      amount: 100,
                      network: "mpesa",
                      status: "success",
                      createdAt: "2026-01-14T12:00:00Z",
                      completedAt: "2026-01-14T12:01:30Z",
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          </div>

          <hr />

          {/* List Transactions */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-600">GET</Badge>
              <code className="text-sm">/v1/payments</code>
            </div>
            <p className="text-sm text-muted-foreground">List all payment transactions</p>

            <div className="space-y-2">
              <p className="text-sm font-semibold">Query Parameters:</p>
              <ul className="text-sm space-y-1 list-disc list-inside">
                <li>
                  <code>limit</code> - Number of records to return (max 100)
                </li>
                <li>
                  <code>status</code> - Filter by status (pending, success, failed)
                </li>
                <li>
                  <code>network</code> - Filter by network (mpesa, airtel)
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Examples */}
      <Card>
        <CardHeader>
          <CardTitle>Code Examples</CardTitle>
          <CardDescription>Integration examples in different programming languages</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="curl">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="curl">cURL</TabsTrigger>
              <TabsTrigger value="python">Python</TabsTrigger>
              <TabsTrigger value="javascript">JavaScript</TabsTrigger>
            </TabsList>

            <TabsContent value="curl" className="space-y-2">
              <div className="relative">
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">{curlExample}</pre>
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard(curlExample, "curl")}
                >
                  {copied === "curl" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="python" className="space-y-2">
              <div className="relative">
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
                  {pythonExample}
                </pre>
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard(pythonExample, "python")}
                >
                  {copied === "python" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="javascript" className="space-y-2">
              <div className="relative">
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
                  {javascriptExample}
                </pre>
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => copyToClipboard(javascriptExample, "javascript")}
                >
                  {copied === "javascript" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Webhooks */}
      <Card>
        <CardHeader>
          <CardTitle>Webhooks</CardTitle>
          <CardDescription>
            Receive real-time notifications about payment status changes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">
            Configure your webhook URL in the Settings page to receive POST requests when payment
            status changes.
          </p>

          <div className="space-y-2">
            <p className="text-sm font-semibold">Webhook Events:</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li>
                <code>payment.success</code> - Payment completed successfully
              </li>
              <li>
                <code>payment.failed</code> - Payment failed
              </li>
              <li>
                <code>payment.pending</code> - Payment is pending
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold">Webhook Payload Example:</p>
            <div className="bg-muted p-4 rounded-lg">
              <pre className="text-xs overflow-x-auto">{webhookExample}</pre>
            </div>
          </div>

          <Alert>
            <AlertDescription>
              <strong>Security:</strong> All webhook requests include a signature in the{" "}
              <code>X-Vipertechs-Signature</code> header. Verify this signature to ensure the
              request is from VIPERTECHS.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Error Codes */}
      <Card>
        <CardHeader>
          <CardTitle>Error Codes</CardTitle>
          <CardDescription>Common error codes and their meanings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Badge variant="destructive">400</Badge>
              <div>
                <p className="text-sm font-semibold">Bad Request</p>
                <p className="text-sm text-muted-foreground">
                  Invalid request parameters or missing required fields
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Badge variant="destructive">401</Badge>
              <div>
                <p className="text-sm font-semibold">Unauthorized</p>
                <p className="text-sm text-muted-foreground">
                  Invalid or missing API key in Authorization header
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Badge variant="destructive">429</Badge>
              <div>
                <p className="text-sm font-semibold">Too Many Requests</p>
                <p className="text-sm text-muted-foreground">
                  Rate limit exceeded. Wait before making more requests.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Badge variant="destructive">500</Badge>
              <div>
                <p className="text-sm font-semibold">Internal Server Error</p>
                <p className="text-sm text-muted-foreground">
                  Something went wrong on our end. Please try again later.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Support */}
      <Card>
        <CardHeader>
          <CardTitle>Support & Resources</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm">
            Need help integrating the API? Check out these resources:
          </p>
          <ul className="text-sm space-y-2 list-disc list-inside">
            <li>
              <a href="#" className="text-primary hover:underline">
                API Reference Documentation
              </a>
            </li>
            <li>
              <a href="#" className="text-primary hover:underline">
                Integration Guides
              </a>
            </li>
            <li>
              <a href="#" className="text-primary hover:underline">
                SDKs and Libraries
              </a>
            </li>
            <li>
              <a href="mailto:support@vipertechs.com" className="text-primary hover:underline">
                Contact Support: support@vipertechs.com
              </a>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
