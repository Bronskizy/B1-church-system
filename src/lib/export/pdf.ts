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

export interface ExecutiveReportData {
  churchName: string;
  generatedAt: string;
  dateRange: string;
  totalMembers: number;
  activeMembers: number;
  totalGiven: number;
  currency: string;
  attendanceSessionsCount: number;
  totalAttendanceCount: number;
  givingDistribution: Array<{ name: string; amount: number }>;
  recentAttendance: Array<{ date: string; serviceName: string; adults: number; children: number; visitors: number; total: number }>;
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

export function generateExecutiveReportHTML(data: ExecutiveReportData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${data.churchName} - Executive Analytics Report</title>
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 30px; color: #0f172a; line-height: 1.5; }
    .report-header { border-bottom: 3px solid #1e3a8a; padding-bottom: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
    .report-header h1 { margin: 0; color: #1e3a8a; font-size: 24px; font-weight: 800; }
    .report-header p { margin: 4px 0 0; color: #64748b; font-size: 13px; }
    .meta-box { font-size: 12px; color: #64748b; text-align: right; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
    .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px; }
    .kpi-card .title { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; }
    .kpi-card .val { font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 4px; }
    .section-title { font-size: 16px; font-weight: 700; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px; margin: 24px 0 12px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
    th { background: #f1f5f9; padding: 8px 12px; text-align: left; font-weight: 700; border-bottom: 1px solid #cbd5e1; color: #475569; }
    td { padding: 8px 12px; border-bottom: 1px solid #f1f5f9; }
    .footer { text-align: center; margin-top: 40px; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 12px; }
    @media print {
      body { margin: 0; }
    }
  </style>
</head>
<body>
  <div class="report-header">
    <div>
      <h1>${data.churchName}</h1>
      <p>Executive Church Management System Analytics & Financial Report</p>
    </div>
    <div class="meta-box">
      <div><strong>Date Range:</strong> ${data.dateRange}</div>
      <div><strong>Generated On:</strong> ${data.generatedAt}</div>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="title">Total Members</div>
      <div class="val">${data.totalMembers.toLocaleString()}</div>
    </div>
    <div class="kpi-card">
      <div class="title">Active Members</div>
      <div class="val">${data.activeMembers.toLocaleString()}</div>
    </div>
    <div class="kpi-card">
      <div class="title">Total Giving</div>
      <div class="val">${data.currency} ${data.totalGiven.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
    </div>
    <div class="kpi-card">
      <div class="title">Total Attendance</div>
      <div class="val">${data.totalAttendanceCount.toLocaleString()}</div>
    </div>
  </div>

  <div class="section-title">Financial Giving Distribution by Fund</div>
  <table>
    <thead>
      <tr>
        <th>Giving Fund Name</th>
        <th style="text-align: right;">Total Amount (${data.currency})</th>
      </tr>
    </thead>
    <tbody>
      ${
        data.givingDistribution.length === 0
          ? '<tr><td colspan="2" style="text-align:center; color:#94a3b8;">No giving distribution recorded in this period.</td></tr>'
          : data.givingDistribution
              .map(
                (g) => `
        <tr>
          <td><strong>${g.name}</strong></td>
          <td style="text-align: right; font-weight: 600;">${data.currency} ${g.amount.toFixed(2)}</td>
        </tr>
      `
              )
              .join('')
      }
    </tbody>
  </table>

  <div class="section-title">Worship Attendance Session Summary</div>
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Service Name</th>
        <th style="text-align: right;">Adults</th>
        <th style="text-align: right;">Children</th>
        <th style="text-align: right;">Visitors</th>
        <th style="text-align: right;">Total Attendance</th>
      </tr>
    </thead>
    <tbody>
      ${
        data.recentAttendance.length === 0
          ? '<tr><td colspan="6" style="text-align:center; color:#94a3b8;">No attendance sessions recorded in this period.</td></tr>'
          : data.recentAttendance
              .map(
                (att) => `
        <tr>
          <td>${att.date}</td>
          <td><strong>${att.serviceName}</strong></td>
          <td style="text-align: right;">${att.adults}</td>
          <td style="text-align: right;">${att.children}</td>
          <td style="text-align: right;">${att.visitors}</td>
          <td style="text-align: right; font-weight: 700; color: #1e3a8a;">${att.total}</td>
        </tr>
      `
              )
              .join('')
      }
    </tbody>
  </table>

  <div class="footer">
    <p>Confidential & Proprietary - Generated by B1 Church Management System for ${data.churchName}.</p>
  </div>
</body>
</html>
  `;
}
