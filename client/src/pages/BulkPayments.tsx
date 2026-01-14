import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Upload, FileText, CheckCircle, XCircle, Clock, Download } from "lucide-react";
import { toast } from "sonner";

export default function BulkPayments() {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvContent, setCsvContent] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Array<{ row: number; field: string; message: string }>
  >([]);

  const bulkPaymentsList = trpc.bulkPayment.list.useQuery({ limit: 50 });
  const uploadMutation = trpc.bulkPayment.upload.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(`Bulk payment uploaded! Processing ${data.validRows} payments...`);
        setCsvFile(null);
        setCsvContent("");
        setValidationErrors([]);
        bulkPaymentsList.refetch();
      } else {
        setValidationErrors(data.errors || []);
        toast.error(`Validation failed: ${data.errors?.length || 0} errors found`);
      }
      setUploading(false);
    },
    onError: (error) => {
      toast.error(`Upload failed: ${error.message}`);
      setUploading(false);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setCsvContent(content);
      };
      reader.readAsText(file);
    }
  };

  const handleUpload = async () => {
    if (!csvFile || !csvContent) {
      toast.error("Please select a CSV file");
      return;
    }

    setUploading(true);
    setValidationErrors([]);

    uploadMutation.mutate({
      csvContent,
      fileName: csvFile.name,
    });
  };

  const downloadTemplate = () => {
    const template = `phoneNumber,amount,contextData,network
+254712345678,100,Payment for service,mpesa
+254700000000,250,Product purchase,airtel`;

    const blob = new Blob([template], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bulk_payment_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500">Completed</Badge>;
      case "processing":
        return <Badge className="bg-blue-500">Processing</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Bulk Payment Requests</h1>
        <p className="text-muted-foreground mt-2">
          Upload a CSV file to process multiple payment requests at once
        </p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload CSV File</CardTitle>
          <CardDescription>
            Upload a CSV file with payment details. Download the template to see the required format.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="mr-2 h-4 w-4" />
              Download Template
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="csv-file">CSV File</Label>
            <Input
              id="csv-file"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              disabled={uploading}
            />
          </div>

          {csvFile && (
            <Alert>
              <FileText className="h-4 w-4" />
              <AlertDescription>
                Selected file: <strong>{csvFile.name}</strong> ({(csvFile.size / 1024).toFixed(2)} KB)
              </AlertDescription>
            </Alert>
          )}

          {validationErrors.length > 0 && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Validation Errors:</strong>
                <ul className="mt-2 space-y-1">
                  {validationErrors.slice(0, 5).map((error, idx) => (
                    <li key={idx}>
                      Row {error.row}, {error.field}: {error.message}
                    </li>
                  ))}
                  {validationErrors.length > 5 && (
                    <li>...and {validationErrors.length - 5} more errors</li>
                  )}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <Button onClick={handleUpload} disabled={!csvFile || uploading} className="w-full">
            {uploading ? (
              <>
                <Clock className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload and Process
              </>
            )}
          </Button>

          <div className="text-sm text-muted-foreground space-y-1">
            <p>
              <strong>CSV Format:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>Column 1: Phone number (e.g., +254712345678)</li>
              <li>Column 2: Amount in KES (e.g., 100)</li>
              <li>Column 3: Context data (e.g., "Payment for service")</li>
              <li>Column 4: Network (optional, "mpesa" or "airtel")</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Payment History */}
      <Card>
        <CardHeader>
          <CardTitle>Bulk Payment History</CardTitle>
          <CardDescription>View all your bulk payment uploads and their status</CardDescription>
        </CardHeader>
        <CardContent>
          {bulkPaymentsList.isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : bulkPaymentsList.data && bulkPaymentsList.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Success</TableHead>
                  <TableHead>Failed</TableHead>
                  <TableHead>Pending</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bulkPaymentsList.data.map((bulk) => (
                  <TableRow key={bulk.id}>
                    <TableCell className="font-medium">{bulk.fileName}</TableCell>
                    <TableCell>{getStatusBadge(bulk.status)}</TableCell>
                    <TableCell>{bulk.totalRecords}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        {bulk.successCount}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <XCircle className="h-4 w-4 text-red-500" />
                        {bulk.failedCount}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-blue-500" />
                        {bulk.pendingCount}
                      </div>
                    </TableCell>
                    <TableCell>{new Date(bulk.createdAt).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No bulk payments uploaded yet. Upload a CSV file to get started.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
