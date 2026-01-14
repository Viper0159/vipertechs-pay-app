/**
 * Export utilities for generating CSV and PDF reports
 */

export interface TransactionRecord {
  id: number;
  transactionId: string;
  phoneNumber: string;
  amount: number;
  network: "mpesa" | "airtel";
  status: "pending" | "success" | "failed";
  createdAt: Date;
  completedAt?: Date;
}

/**
 * Export transactions to CSV format
 */
export function exportToCSV(transactions: TransactionRecord[], filename = "transactions.csv"): void {
  const headers = ["Transaction ID", "Phone Number", "Amount (KES)", "Network", "Status", "Date", "Completed"];

  const rows = transactions.map((tx) => [
    tx.transactionId,
    tx.phoneNumber,
    tx.amount.toFixed(2),
    tx.network.toUpperCase(),
    tx.status.charAt(0).toUpperCase() + tx.status.slice(1),
    new Date(tx.createdAt).toLocaleString("en-KE"),
    tx.completedAt ? new Date(tx.completedAt).toLocaleString("en-KE") : "-",
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row
        .map((cell) => {
          // Escape quotes and wrap in quotes if contains comma
          const escaped = String(cell).replace(/"/g, '""');
          return escaped.includes(",") ? `"${escaped}"` : escaped;
        })
        .join(",")
    ),
  ].join("\n");

  downloadFile(csvContent, filename, "text/csv");
}

/**
 * Export transactions to JSON format
 */
export function exportToJSON(transactions: TransactionRecord[], filename = "transactions.json"): void {
  const data = {
    exportDate: new Date().toISOString(),
    totalTransactions: transactions.length,
    totalAmount: transactions.reduce((sum, tx) => sum + tx.amount, 0),
    transactions: transactions.map((tx) => ({
      transactionId: tx.transactionId,
      phoneNumber: tx.phoneNumber,
      amount: tx.amount,
      network: tx.network,
      status: tx.status,
      createdAt: tx.createdAt.toISOString(),
      completedAt: tx.completedAt?.toISOString() || null,
    })),
  };

  const jsonContent = JSON.stringify(data, null, 2);
  downloadFile(jsonContent, filename, "application/json");
}

/**
 * Generate PDF report (requires external library like jsPDF)
 * For now, this creates a formatted text version
 */
export function generatePDFReport(
  transactions: TransactionRecord[],
  merchantName: string,
  dateRange: string
): string {
  const totalAmount = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const successCount = transactions.filter((tx) => tx.status === "success").length;
  const failedCount = transactions.filter((tx) => tx.status === "failed").length;
  const successRate = ((successCount / transactions.length) * 100).toFixed(1);

  const report = `
================================================================================
                        VIPERTECHS PAYMENT REPORT
================================================================================

Generated: ${new Date().toLocaleString("en-KE")}
Merchant: ${merchantName}
Period: ${dateRange}

================================================================================
                            SUMMARY METRICS
================================================================================

Total Transactions:     ${transactions.length}
Total Revenue:          KES ${totalAmount.toLocaleString("en-KE", { minimumFractionDigits: 2 })}
Successful Payments:    ${successCount} (${successRate}%)
Failed Payments:        ${failedCount}
Average Transaction:    KES ${(totalAmount / transactions.length).toFixed(2)}

================================================================================
                        TRANSACTION DETAILS
================================================================================

${[
  "ID".padEnd(15),
  "Phone".padEnd(15),
  "Amount".padEnd(12),
  "Network".padEnd(10),
  "Status".padEnd(10),
  "Date".padEnd(20),
]
  .join(" | ")
  .trim()}

${"-".repeat(92)}

${transactions
  .map(
    (tx) =>
      [
        tx.transactionId.padEnd(15),
        tx.phoneNumber.padEnd(15),
        `KES ${tx.amount}`.padEnd(12),
        tx.network.toUpperCase().padEnd(10),
        tx.status.padEnd(10),
        new Date(tx.createdAt).toLocaleString("en-KE").padEnd(20),
      ]
        .join(" | ")
        .trim()
  )
  .join("\n")}

================================================================================
                          PAYMENT METHODS
================================================================================

${getPaymentMethodBreakdown(transactions)}

================================================================================
                            NOTES
================================================================================

- All amounts are in Kenyan Shillings (KES)
- Successful payments are typically settled within 24 hours
- For support, contact: support@vipertechs.com

================================================================================
                    © 2025 VIPERTECHS. All rights reserved.
================================================================================
  `;

  return report;
}

/**
 * Get payment method breakdown
 */
function getPaymentMethodBreakdown(transactions: TransactionRecord[]): string {
  const mpesaCount = transactions.filter((tx) => tx.network === "mpesa").length;
  const airtelCount = transactions.filter((tx) => tx.network === "airtel").length;
  const mpesaAmount = transactions
    .filter((tx) => tx.network === "mpesa")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const airtelAmount = transactions
    .filter((tx) => tx.network === "airtel")
    .reduce((sum, tx) => sum + tx.amount, 0);

  return `
M-Pesa (Safaricom):
  - Transactions: ${mpesaCount}
  - Total Amount: KES ${mpesaAmount.toLocaleString("en-KE", { minimumFractionDigits: 2 })}

Airtel Money:
  - Transactions: ${airtelCount}
  - Total Amount: KES ${airtelAmount.toLocaleString("en-KE", { minimumFractionDigits: 2 })}
  `;
}

/**
 * Helper function to download file
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export analytics summary
 */
export function exportAnalyticsSummary(
  merchantName: string,
  totalTransactions: number,
  totalRevenue: number,
  successRate: number,
  dateRange: string
): void {
  const report = `
VIPERTECHS Analytics Summary
Generated: ${new Date().toLocaleString("en-KE")}
Merchant: ${merchantName}
Period: ${dateRange}

Key Metrics:
- Total Transactions: ${totalTransactions}
- Total Revenue: KES ${totalRevenue.toLocaleString("en-KE")}
- Success Rate: ${successRate}%
- Average Transaction: KES ${(totalRevenue / totalTransactions).toFixed(2)}

© 2025 VIPERTECHS
  `;

  downloadFile(report, `analytics-summary-${Date.now()}.txt`, "text/plain");
}
