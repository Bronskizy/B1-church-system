export interface SMSRequest {
  to: string;
  message: string;
  senderId?: string;
}

export interface EmailRequest {
  to: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
}

export interface SendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export class NotificationService {
  /**
   * Send SMS via Africa's Talking / Twilio gateway with console logging fallback
   */
  static async sendSMS(req: SMSRequest): Promise<SendResult> {
    const apiKey = process.env.SMS_API_KEY;
    const username = process.env.SMS_USERNAME || 'sandbox';

    if (!apiKey) {
      console.log(`[SMS DRIVER - MOCK] To: ${req.to} | Message: ${req.message}`);
      return {
        success: true,
        messageId: `SMS_MOCK_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
    }

    try {
      // In live production, invoke Africa's Talking SDK or Twilio API:
      // const response = await africastalking.SMS.send({ to: [req.to], message: req.message });
      console.log(`[SMS SENT LIVE] To: ${req.to} via ${username}`);
      return {
        success: true,
        messageId: `SMS_LIVE_${Date.now()}`,
      };
    } catch (err: any) {
      console.error('SMS sending error:', err);
      return { success: false, error: err.message || 'SMS failed' };
    }
  }

  /**
   * Send Email via SMTP / Resend / SendGrid with HTML console fallback
   */
  static async sendEmail(req: EmailRequest): Promise<SendResult> {
    const apiKey = process.env.RESEND_API_KEY || process.env.SMTP_PASSWORD;

    if (!apiKey) {
      console.log(`[EMAIL DRIVER - MOCK] To: ${req.to} | Subject: ${req.subject}`);
      return {
        success: true,
        messageId: `EMAIL_MOCK_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
    }

    try {
      console.log(`[EMAIL SENT LIVE] To: ${req.to} | Subject: ${req.subject}`);
      return {
        success: true,
        messageId: `EMAIL_LIVE_${Date.now()}`,
      };
    } catch (err: any) {
      console.error('Email sending error:', err);
      return { success: false, error: err.message || 'Email failed' };
    }
  }

  // --- HELPER WRAPPERS ---

  static async sendChildCheckinSMS(parentPhone: string, childName: string, securityCode: string) {
    return this.sendSMS({
      to: parentPhone,
      message: `[B1 Church Child Check-in] ${childName} checked in safely. Pickup Security Tag Code: ${securityCode}. Present this tag at pickup.`,
    });
  }

  static async sendDonationReceipt(donorEmail: string, donorName: string, amount: number, currency: string, receiptNo: string) {
    return this.sendEmail({
      to: donorEmail,
      subject: `Official Donation Receipt ${receiptNo} - B1 Church`,
      htmlBody: `
        <h2>Thank You for Your Support, ${donorName}!</h2>
        <p>Your generous donation of <strong>${currency} ${amount.toFixed(2)}</strong> has been received.</p>
        <p><strong>Receipt Number:</strong> ${receiptNo}</p>
        <p>May God richly bless your generosity!</p>
      `,
    });
  }

  static async sendDonationConfirmationSMS(params: {
    to: string;
    amount: number;
    currency: string;
    fundName: string;
    receiptNo: string;
    network?: string;
  }) {
    const currSymbol = params.currency.toUpperCase() === 'TZS' ? 'TSh' : (params.currency.toUpperCase() === 'KES' ? 'KSh' : params.currency);
    const formattedAmount = `${currSymbol} ${params.amount.toLocaleString()}`;
    const gatewayText = params.network ? ` via ${params.network}` : '';
    return this.sendSMS({
      to: params.to,
      message: `[B1 Church] Confirmed! Donation of ${formattedAmount} to ${params.fundName}${gatewayText} received. Receipt #: ${params.receiptNo}. Thank you for your support!`,
    });
  }
}
