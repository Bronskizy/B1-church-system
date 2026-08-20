export interface ReceiptData {
  receiptNumber: string;
  donorName: string;
  donorEmail?: string;
  amount: number;
  currency: string;
  fundName: string;
  paymentMethod: string;
  transactionRef: string;
  date: Date | string;
  churchName: string;
  churchAddress?: string;
}

export interface AttendanceReportData {
  title: string;
  dateRange: string;
  totalServices: number;
  totalAttendance: number;
  adultCount: number;
  childCount: number;
  visitorCount: number;
  sessions: Array<{
    date: string;
    serviceName: string;
    adults: number;
    children: number;
    visitors: number;
    total: number;
  }>;
}

export function generatePrintableReceiptHTML(data: ReceiptData): string {
  const formattedDate =
    data.date instanceof Date ? data.date.toLocaleDateString() : data.date;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Donation Receipt ${data.receiptNumber}</title>
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 40px; color: #1f2937; }
    .receipt-box { max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e5e7eb; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
    .header { text-align: center; border-bottom: 2px solid #4f46e5; padding-bottom: 15px; margin-bottom: 20px; }
    .header h1 { margin: 0; color: #4f46e5; font-size: 24px; }
    .header p { margin: 4px 0 0; color: #6b7280; font-size: 14px; }
    .title { font-size: 18px; font-weight: bold; text-transform: uppercase; margin-bottom: 20px; color: #111827; }
    .table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .table td { padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
    .table td.label { color: #6b7280; font-size: 14px; width: 40%; }
    .table td.value { font-weight: 600; font-size: 15px; text-align: right; }
    .total-row td { border-top: 2px solid #111827; font-size: 18px; font-weight: bold; color: #4f46e5; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 15px; }
    @media print {
      body { margin: 0; }
      .receipt-box { border: none; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="receipt-box">
    <div class="header">
      <h1>${data.churchName}</h1>
      <p>${data.churchAddress || 'Official Donation Tax Receipt'}</p>
    </div>
    <div class="title">Official Giving Receipt</div>
    <table class="table">
      <tr>
        <td class="label">Receipt Number:</td>
        <td class="value">${data.receiptNumber}</td>
      </tr>
      <tr>
        <td class="label">Date:</td>
        <td class="value">${formattedDate}</td>
      </tr>
      <tr>
        <td class="label">Donor Name:</td>
        <td class="value">${data.donorName}</td>
      </tr>
      <tr>
        <td class="label">Fund:</td>
        <td class="value">${data.fundName}</td>
      </tr>
      <tr>
        <td class="label">Payment Method:</td>
        <td class="value">${data.paymentMethod}</td>
      </tr>
      <tr>
        <td class="label">Transaction Ref:</td>
        <td class="value">${data.transactionRef}</td>
      </tr>
      <tr class="total-row">
        <td class="label">Total Amount:</td>
        <td class="value">${data.currency} ${data.amount.toFixed(2)}</td>
      </tr>
    </table>
    <div class="footer">
      <p>Thank you for your generous contribution to ${data.churchName}.</p>
      <p>This receipt serves as an official tax-deductible contribution record.</p>
    </div>
  </div>
</body>
</html>
  `;
}
