// src/lib/email.ts
import nodemailer from 'nodemailer';

// Validate environment variables
function validateEmailConfig() {
  const required = ['EMAIL_HOST', 'EMAIL_USER', 'EMAIL_PASSWORD'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing email configuration: ${missing.join(', ')}`);
  }
}

// Create email transporter
export const emailTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Verify connection on startup
emailTransporter.verify((error) => {
  if (error) {
    console.error('Email transporter error:', error);
  } else {
    console.log('Email transporter is ready');
  }
});

// Main function to send payment confirmation
export async function sendPaymentConfirmationEmail(
  to: string, 
  userName?: string
): Promise<boolean> {
  try {
    validateEmailConfig();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"TechVaseegrah" <noreply@techvaseegrah.com>',
      to,
      subject: 'Payment Confirmation - TechVaseegrah',
      text: `Dear ${userName || 'Customer'},

Form submitted successfully and ₹100 payment completed.

Thank you for your payment!

Best regards,
TechVaseegrah Team`,
      html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Confirmation</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Payment Successful!</h1>
    </div>
    
    <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-top: 0;">Hello ${userName || 'Valued Customer'},</h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
            <p style="margin: 0; font-size: 16px;">
                <strong>Form submitted successfully and ₹100 payment completed.</strong>
            </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
            <div style="background-color: #28a745; color: white; padding: 15px 30px; border-radius: 50px; display: inline-block; font-size: 18px; font-weight: bold;">
                ₹100 PAID
            </div>
        </div>
        
        <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Payment Status:</strong> Completed ✓
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}
            </p>
            <p style="color: #666; font-size: 14px; margin: 0;">
                <strong>Time:</strong> ${new Date().toLocaleTimeString('en-IN')}
            </p>
        </div>
    </div>
    
    <div style="text-align: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px;">
            This is an automated confirmation email. Please do not reply.<br>
            © ${new Date().getFullYear()} TechVaseegrah. All rights reserved.
        </p>
    </div>
</body>
</html>`,
    };

    const info = await emailTransporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}