import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Download, Calendar } from "lucide-react";

// Mock analytics data
const transactionVolumeData = [
  { date: "Mon", transactions: 24, amount: 120000 },
  { date: "Tue", transactions: 32, amount: 150000 },
  { date: "Wed", transactions: 28, amount: 140000 },
  { date: "Thu", transactions: 45, amount: 225000 },
  { date: "Fri", transactions: 52, amount: 260000 },
  { date: "Sat", transactions: 38, amount: 190000 },
  { date: "Sun", transactions: 21, amount: 105000 },
];

const successRateData = [
  { date: "Mon", success: 95, failed: 5 },
  { date: "Tue", success: 97, failed: 3 },
  { date: "Wed", success: 94, failed: 6 },
  { date: "Thu", success: 98, failed: 2 },
  { date: "Fri", success: 96, failed: 4 },
  { date: "Sat", success: 95, failed: 5 },
  { date: "Sun", success: 93, failed: 7 },
];

const paymentMethodData = [
  { name: "M-Pesa", value: 65, color: "#667eea" },
  { name: "Airtel Money", value: 30, color: "#764ba2" },
  { name: "Stripe", value: 5, color: "#f093fb" },
];

export default function Analytics() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState("week");

  const totalTransactions = transactionVolumeData.reduce((sum, day) => sum + day.transactions, 0);
  const totalRevenue = transactionVolumeData.reduce((sum, day) => sum + day.amount, 0);
  const avgSuccessRate = (
    successRateData.reduce((sum, day) => sum + day.success, 0) / successRateData.length
  ).toFixed(1);
  const totalFailed = successRateData.reduce((sum, day) => sum + day.failed, 0);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="text-muted-foreground mt-2">Track your payment performance and trends</p>
          </div>
          <div className="flex gap-2">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">Last 30 Days</SelectItem>
                <SelectItem value="quarter">Last 90 Days</SelectItem>
                <SelectItem value="year">Last Year</SelectItem>
              </SelectContent>
            </Select>
            <Button className="gap-2">
              <Download className="w-4 h-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalTransactions}</div>
              <p className="text-xs text-green-600 mt-1">↑ 12% from last week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">KES {(totalRevenue / 1000).toFixed(0)}K</div>
              <p className="text-xs text-green-600 mt-1">↑ 8% from last week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Success Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{avgSuccessRate}%</div>
              <p className="text-xs text-green-600 mt-1">↑ 2% from last week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Failed Payments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalFailed}</div>
              <p className="text-xs text-red-600 mt-1">↓ 1 from last week</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Transaction Volume */}
          <Card>
            <CardHeader>
              <CardTitle>Transaction Volume</CardTitle>
              <CardDescription>Daily transaction count and revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={transactionVolumeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="transactions"
                    stroke="#667eea"
                    strokeWidth={2}
                    name="Transactions"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="amount"
                    stroke="#764ba2"
                    strokeWidth={2}
                    name="Revenue (KES)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Success Rate */}
          <Card>
            <CardHeader>
              <CardTitle>Success Rate</CardTitle>
              <CardDescription>Payment success vs failure rate</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={successRateData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="success" stackId="a" fill="#10b981" name="Success %" />
                  <Bar dataKey="failed" stackId="a" fill="#ef4444" name="Failed %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Payment Methods & Top Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment Methods */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Methods</CardTitle>
              <CardDescription>Distribution of payment methods</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={paymentMethodData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {paymentMethodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Top Transactions</CardTitle>
              <CardDescription>Highest value transactions this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { id: "TXN-001", amount: 50000, phone: "0712345678", network: "mpesa", status: "success" },
                  { id: "TXN-002", amount: 35000, phone: "0625123456", network: "airtel", status: "success" },
                  { id: "TXN-003", amount: 28000, phone: "0714567890", network: "mpesa", status: "success" },
                  { id: "TXN-004", amount: 22000, phone: "0601234567", network: "airtel", status: "failed" },
                  { id: "TXN-005", amount: 18500, phone: "0719876543", network: "mpesa", status: "success" },
                ].map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{tx.id}</p>
                      <p className="text-xs text-muted-foreground">{tx.phone}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">KES {tx.amount.toLocaleString()}</p>
                      <Badge variant="outline" className={tx.status === "success" ? "bg-green-50" : "bg-red-50"}>
                        {tx.status === "success" ? "✓ Success" : "✗ Failed"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Export Options */}
        <Card>
          <CardHeader>
            <CardTitle>Export Reports</CardTitle>
            <CardDescription>Download your transaction data in various formats</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="outline" className="gap-2 h-auto py-4">
                <Download className="w-4 h-4" />
                <div className="text-left">
                  <p className="font-medium text-sm">CSV Export</p>
                  <p className="text-xs text-muted-foreground">Spreadsheet format</p>
                </div>
              </Button>
              <Button variant="outline" className="gap-2 h-auto py-4">
                <Download className="w-4 h-4" />
                <div className="text-left">
                  <p className="font-medium text-sm">PDF Report</p>
                  <p className="text-xs text-muted-foreground">Formatted report</p>
                </div>
              </Button>
              <Button variant="outline" className="gap-2 h-auto py-4">
                <Download className="w-4 h-4" />
                <div className="text-left">
                  <p className="font-medium text-sm">JSON Data</p>
                  <p className="text-xs text-muted-foreground">Raw data format</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
