import nodemailer from 'nodemailer';

interface EmailData {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailData): Promise<boolean> {
  try {
    // Get email configuration from environment variables
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT || '587');
    const smtpUser = process.env.SMTP_USER;
    const smtpPassword = process.env.SMTP_PASS;
    const fromEmail = process.env.FROM_EMAIL || 'noreply@techvaseegrah.com';

    // If email settings are not configured, log and return success (to avoid breaking functionality)
    if (!smtpHost || !smtpUser || !smtpPassword) {
      console.warn('Email configuration not found. Skipping email delivery.');
      console.log(`Would have sent email to: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Body: ${html}`);
      return true; // Return true to not break the flow
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // true for 465, false for other ports
      auth: {
        user: smtpUser,
        pass: smtpPassword,
      },
    });

    // Verify connection configuration
    await transporter.verify();

    // Send mail
    const info = await transporter.sendMail({
      from: `"TechVaseegrah" <${fromEmail}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      html, // html body
    });

    console.log('Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

export async function sendFormSubmissionNotification(email: string, name: string, type: string, phone?: string) {
  const subject = 'Internship Application Received - TechVaseegrah';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2e4369;">Internship Application Received</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>We have successfully received your internship application for <strong>${type}</strong>.</p>
      ${phone ? `<p><strong>Contact:</strong> ${phone}</p>` : ''}
      <p>Our team will review your application and get back to you shortly.</p>
      <p>If you have any questions, feel free to reach out to us.</p>
      <br/>
      <p>Best regards,<br/>The TechVaseegrah Team</p>
      <hr style="margin-top: 20px; border: 0; border-top: 1px solid #eee;" />
      <p style="font-size: 12px; color: #777;">This is an automated message. Please do not reply to this email.</p>
    </div>
  `;

  return await sendEmail({ to: email, subject, html });
}

export async function sendPaymentConfirmation(email: string, name: string, type: string, orderId?: string, phone?: string) {
  const subject = 'Payment Confirmation - TechVaseegrah Internship';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2e4369;">Payment Confirmation</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>Your payment for the <strong>${type}</strong> internship has been successfully processed.</p>
      ${orderId ? `<p><strong>Order ID:</strong> ${orderId}</p>` : ''}
      ${phone ? `<p><strong>Contact:</strong> ${phone}</p>` : ''}
      <p>Thank you for your payment. Your application is now complete and under review.</p>
      <p>You will receive further communication regarding your internship shortly.</p>
      <br/>
      <p>Best regards,<br/>The TechVaseegrah Team</p>
      <hr style="margin-top: 20px; border: 0; border-top: 1px solid #eee;" />
      <p style="font-size: 12px; color: #777;">This is an automated message. Please do not reply to this email.</p>
    </div>
  `;

  return await sendEmail({ to: email, subject, html });
}

export async function sendPaymentFailureNotification(email: string, name: string, type: string, phone?: string) {
  const subject = 'Payment Issue - TechVaseegrah Internship';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #d9534f;">Payment Issue</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>We noticed that there was an issue with your payment for the <strong>${type}</strong> internship.</p>
      <p>Please try making the payment again or contact our support team for assistance.</p>
      <p>If you believe this is an error, please reach out to us immediately.</p>
      ${phone ? `<p><strong>Contact:</strong> ${phone}</p>` : ''}
      <br/>
      <p>Best regards,<br/>The TechVaseegrah Team</p>
      <hr style="margin-top: 20px; border: 0; border-top: 1px solid #eee;" />
      <p style="font-size: 12px; color: #777;">This is an automated message. Please do not reply to this email.</p>
    </div>
  `;

  return await sendEmail({ to: email, subject, html });
}