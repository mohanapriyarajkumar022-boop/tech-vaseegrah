import nodemailer from 'nodemailer';

// Validate environment variables
function validateEmailConfig(): boolean {
  const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error(`Missing email configuration: ${missing.join(', ')}`);
    return false;
  }
  return true;
}

// Create email transporter
export const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: parseInt(process.env.SMTP_PORT || '587') === 465, // Use secure connection for port 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS, 
  },
  // Additional options for Gmail
  tls: {
    rejectUnauthorized: false, // Temporary fix for certificate issues
  },
});

// Verify connection on startup
// Only run verification if environment variables are set
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  // Test connection asynchronously
  emailTransporter.verify((error) => {
    if (error) {
      console.error('❌ Email transporter verification failed:', error);
      console.log('SMTP Config used:', {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        user: process.env.SMTP_USER,
        secure: parseInt(process.env.SMTP_PORT || '587') === 465
      });
    } else {
      console.log('✅ Email transporter is ready and verified');
    }
  });
} else {
  console.log('⚠️ Email transporter not configured - missing environment variables');
  console.log('Expected variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS');
}

// Function to send payment successful email
export async function sendPaymentSuccessfulEmail(
  to: string, 
  userName: string,
  internshipType: string,
  startDate: string,
  endDate: string,
  orderId?: string,
  contactNumber?: string
): Promise<boolean> {
  try {
    const configValid = validateEmailConfig();
    if (!configValid) {
      console.error('❌ Email configuration is incomplete, cannot send email');
      console.log('SMTP Config status:', {
        host: !!process.env.SMTP_HOST,
        port: !!process.env.SMTP_PORT,
        user: !!process.env.SMTP_USER,
        pass: !!process.env.SMTP_PASS ? '***SET***' : 'NOT SET'
      });
      return false;
    }
    
    const currentDate = new Date();
    const mailOptions = {
      from: process.env.FROM_EMAIL || '"TechVaseegrah" <noreply@techvaseegrah.com>',
      to,
      subject: `Payment Confirmation - ${internshipType} Internship`,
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
        <h1 style="color: white; margin: 0; font-size: 24px;">Payment Received</h1>
    </div>
    
    <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-top: 0;">Hello ${userName},</h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
            <p style="margin: 0; font-size: 16px;">
                <strong>Your payment has been successfully received for your ${internshipType} internship. Thank you!</strong>
            </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
            <div style="background-color: #28a745; color: white; padding: 15px 30px; border-radius: 50px; display: inline-block; font-size: 18px; font-weight: bold;">
                ₹100 PAID
            </div>
        </div>
        
        <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Internship Program:</strong> ${internshipType}
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Start Date:</strong> ${startDate}
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>End Date:</strong> ${endDate}
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Payment Status:</strong> Completed ✓
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Internship Type:</strong> ${internshipType}
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Amount:</strong> ₹100
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Date:</strong> ${currentDate.toLocaleDateString('en-IN')}
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Time:</strong> ${currentDate.toLocaleTimeString('en-IN')}
            </p>
            ${orderId ? `<p style="color: #666; font-size: 14px; margin: 0;">
                <strong>Order ID:</strong> ${orderId}
            </p>` : ''}
            ${contactNumber ? `<p style="color: #666; font-size: 14px; margin: 0;">
                <strong>Contact Number:</strong> ${contactNumber}
            </p>` : ''}
        </div>
        
        <div style="background-color: #f0f8ff; padding: 15px; border-radius: 8px; margin-top: 20px; border-left: 4px solid #17a2b8;">
            <p style="margin: 0; font-size: 14px; color: #17a2b8;">
                <strong>Note:</strong> Your internship application is now being processed. We will contact you soon with further details.
            </p>
        </div>
    </div>
    
    <div style="text-align: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px;">
            This is an automated confirmation email. Please do not reply.<br>
            © ${currentDate.getFullYear()} TechVaseegrah. All rights reserved.
        </p>
    </div>
</body>
</html>`,
    };

    console.log(`📨 Attempting to send payment successful email to: ${to}`);
    const info = await emailTransporter.sendMail(mailOptions);
    console.log('✅ Payment successful email sent successfully:', info.messageId);
    return true;
  } catch (error: any) {
    console.error('❌ Failed to send payment successful email:', {
      error: error.message,
      code: error.code,
      to,
      userName,
      stack: error.stack
    });
    return false;
  }
}

// Function to send a test email to verify configuration
export async function sendTestEmail(to: string): Promise<boolean> {
  try {
    const configValid = validateEmailConfig();
    if (!configValid) {
      console.error('❌ Test email configuration is incomplete');
      return false;
    }
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || '"TechVaseegrah Test" <noreply@techvaseegrah.com>',
      to,
      subject: 'Test Email - TechVaseegrah',
      text: 'This is a test email to verify your Nodemailer configuration.',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2e4369;">Test Email</h2>
          <p>This is a test email to verify your Nodemailer configuration.</p>
          <p>If you received this email, your configuration is working correctly!</p>
          <br/>
          <p>Best regards,<br/>The TechVaseegrah Team</p>
        </div>
      `,
    };

    console.log('📨 Attempting to send test email to:', to);
    const info = await emailTransporter.sendMail(mailOptions);
    console.log('✅ Test email sent successfully:', info.messageId);
    return true;
  } catch (error: any) {
    console.error('❌ Failed to send test email:', {
      error: error.message,
      code: error.code,
      to,
      stack: error.stack
    });
    return false;
  }
}