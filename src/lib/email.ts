import nodemailer from 'nodemailer';

// Types for students
export interface Student {
  id: string;
  email: string;
  name: string;
  internshipName?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  email: string;
  error?: string;
}

// Validate environment variables
function validateEmailConfig() {
  const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error(`Missing email configuration: ${missing.join(', ')}`);
    return false;
  }
  return true;
}

// Create email transporter
export const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: parseInt(process.env.SMTP_PORT || '587') === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS, 
  },
  // Additional options for Gmail
  tls: {
    rejectUnauthorized: false,
  },
});

// Verify connection on startup
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  emailTransporter.verify((error) => {
    if (error) {
      console.error('❌ Email transporter verification failed:', error.message);
    } else {
      console.log('✅ Email transporter is ready');
    }
  });
}

// ========== NEW FUNCTIONS FOR MULTIPLE STUDENTS ==========

/**
 * Send payment confirmation to a single student
 */
export async function sendPaymentConfirmationToStudent(
  student: Student
): Promise<EmailResult> {
  try {
    const configValid = validateEmailConfig();
    if (!configValid) {
      console.error('❌ Email configuration is incomplete');
      return {
        success: false,
        email: student.email,
        error: 'Email configuration incomplete'
      };
    }

    const mailOptions = {
      from: process.env.FROM_EMAIL || process.env.SMTP_USER || '"TechVaseegrah" <noreply@techvaseegrah.com>',
      to: student.email, // Individual student email
      subject: `Payment Confirmed - ${student.internshipName || 'Internship'} Application`,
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
        <h1 style="color: white; margin: 0; font-size: 24px;">Payment Confirmed!</h1>
    </div>
    
    <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-top: 0;">Hello ${student.name},</h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
            <p style="margin: 0; font-size: 16px;">
                <strong>Your payment has been successfully received for your ${student.internshipName || 'internship'} application.</strong>
            </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
            <div style="background-color: #28a745; color: white; padding: 15px 30px; border-radius: 50px; display: inline-block; font-size: 18px; font-weight: bold;">
                ✅ Payment Received
            </div>
        </div>
        
        <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
            <h3 style="color: #333; margin-bottom: 15px;">Payment Details:</h3>
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 8px 0; color: #666; width: 120px;"><strong>Student Name:</strong></td>
                    <td style="padding: 8px 0; color: #333;">${student.name}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #666;"><strong>Email:</strong></td>
                    <td style="padding: 8px 0; color: #333;">${student.email}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #666;"><strong>Internship:</strong></td>
                    <td style="padding: 8px 0; color: #333;">${student.internshipName || 'Not specified'}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #666;"><strong>Status:</strong></td>
                    <td style="padding: 8px 0; color: #28a745;"><strong>PAID ✓</strong></td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #666;"><strong>Date:</strong></td>
                    <td style="padding: 8px 0; color: #333;">${new Date().toLocaleDateString('en-IN')}</td>
                </tr>
            </table>
        </div>
        
        <div style="background-color: #f0f8ff; padding: 15px; border-radius: 8px; margin-top: 20px; border-left: 4px solid #17a2b8;">
            <p style="margin: 0; font-size: 14px; color: #17a2b8;">
                <strong>Next Steps:</strong> Your application is now being processed. You will receive further instructions soon.
            </p>
        </div>
        
        <div style="margin-top: 30px; padding: 15px; background-color: #f9f9f9; border-radius: 8px; text-align: center;">
            <p style="margin: 0; color: #666; font-size: 14px;">
                If you have any questions, please contact our support team.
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
      text: `Hello ${student.name}, your payment has been successfully received for your ${student.internshipName || 'internship'} internship. Thank you!`,
    };

    console.log(`📨 Sending payment confirmation to: ${student.email}`);
    const info = await emailTransporter.sendMail(mailOptions);
    
    console.log(`✅ Payment confirmation sent to ${student.email}`);
    return {
      success: true,
      messageId: info.messageId,
      email: student.email
    };
  } catch (error: any) {
    console.error(`❌ Failed to send payment confirmation to ${student.email}:`, error.message);
    
    return {
      success: false,
      email: student.email,
      error: error.message
    };
  }
}

/**
 * Send payment confirmations to multiple students with delays
 * This sends individual emails to each student
 */
export async function sendBulkPaymentConfirmations(
  students: Student[]
): Promise<EmailResult[]> {
  try {
    console.log(`📧 Starting bulk email sending for ${students.length} student(s)`);
    
    const results: EmailResult[] = [];
    
    // Create a new transporter for bulk sending with pooling
    const bulkTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: parseInt(process.env.SMTP_PORT || '587') === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      pool: true, // Enable connection pooling
      maxConnections: 3, // Max 3 parallel connections
      maxMessages: 50, // Max messages per connection
    });
    
    // Send emails one by one with delay to avoid Gmail limits
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      
      try {
        // Add delay between emails (Gmail limit: ~60-100 emails per minute)
        if (i > 0) {
          await delay(2000); // 2 seconds between emails
        }
        
        const mailOptions = {
          from: process.env.FROM_EMAIL || process.env.SMTP_USER || '"TechVaseegrah" <noreply@techvaseegrah.com>',
          to: student.email, // SINGLE recipient - each student gets individual email
          subject: `Payment Confirmed - ${student.internshipName || 'Internship'} Application`,
          html: generateStudentPaymentEmail(student),
          text: `Hello ${student.name}, your payment has been successfully received for your ${student.internshipName || 'internship'} internship. Thank you!`,
        };
        
        console.log(`📧 [${i + 1}/${students.length}] Sending to: ${student.email}`);
        
        const info = await bulkTransporter.sendMail(mailOptions);
        
        results.push({
          success: true,
          messageId: info.messageId,
          email: student.email
        });
        
        console.log(`✅ [${i + 1}/${students.length}] Sent to: ${student.email}`);
        
      } catch (error: any) {
        console.error(`❌ Failed to send to ${student.email}:`, error.message);
        
        results.push({
          success: false,
          email: student.email,
          error: error.message
        });
        
        // If it's a rate limit error, wait longer
        if (error.responseCode === 421 || error.message.includes('rate limit') || error.message.includes('quota')) {
          console.log('⚠️ Rate limit detected, waiting 30 seconds...');
          await delay(30000); // Wait 30 seconds
        }
      }
    }
    
    // Close the transporter
    bulkTransporter.close();
    
    // Log summary
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    
    console.log(`
📊 Bulk Email Summary:`);
    console.log(`   Total: ${students.length}`);
    console.log(`   ✅ Success: ${successful}`);
    console.log(`   ❌ Failed: ${failed}`);
    
    // Log failed emails for retry
    if (failed > 0) {
      const failedEmails = results
        .filter(r => !r.success)
        .map(r => `${r.email}: ${r.error}`);
      console.log('Failed emails:', failedEmails);
    }
    
    return results;
    
  } catch (error: any) {
    console.error('❌ Bulk email sending failed:', error.message);
    throw error;
  }
}

// Helper function for delay
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Helper function to generate email HTML
function generateStudentPaymentEmail(student: Student): string {
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Confirmation</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Payment Confirmed!</h1>
    </div>
    
    <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-top: 0;">Hello ${student.name},</h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
            <p style="margin: 0; font-size: 16px;">
                <strong>Your payment has been successfully received for your ${student.internshipName || 'internship'} application.</strong>
            </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
            <div style="background-color: #28a745; color: white; padding: 15px 30px; border-radius: 50px; display: inline-block; font-size: 18px; font-weight: bold;">
                ✅ Payment Received
            </div>
        </div>
        
        <p>Thank you for completing your payment. Your internship application is now being processed. You will receive further instructions regarding the internship program soon.</p>
        
        <div style="margin-top: 30px; padding: 15px; background-color: #f9f9f9; border-radius: 8px; text-align: center;">
            <p style="margin: 0; color: #666; font-size: 14px;">
                If you have any questions, please contact our support team.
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
</html>`;
}

/**
 * Quick test function to verify email setup
 */
export async function testEmailSetup(): Promise<boolean> {
  try {
    console.log('🔧 Testing email configuration...');
    
    // Check if variables exist
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.error('❌ Missing SMTP_USER or SMTP_PASS in environment variables');
      return false;
    }
    
    // Test connection
    await emailTransporter.verify();
    console.log('✅ SMTP connection verified');
    
    // Send a test email to yourself
    const testStudent: Student = {
      id: 'test-1',
      email: process.env.SMTP_USER, // Send to yourself for testing
      name: 'Test Student',
      internshipName: 'Web Development'
    };
    
    console.log('📧 Sending test email...');
    const result = await sendPaymentConfirmationToStudent(testStudent);
    
    if (result.success) {
      console.log('✅ Test email sent successfully!');
      return true;
    } else {
      console.error('❌ Test email failed:', result.error);
      return false;
    }
    
  } catch (error: any) {
    console.error('❌ Email setup test failed:', error.message);
    return false;
  }
}

// Keep your existing functions (unchanged)
export async function sendFormSubmissionNotification(
  to: string,
  userName: string,
  internshipType: string,
  whatsappNumber: string
): Promise<boolean> {
  try {
    const configValid = validateEmailConfig();
    if (!configValid) {
      console.error('❌ Email configuration is incomplete, cannot send email');
      return false;
    }
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || '"TechVaseegrah" <noreply@techvaseegrah.com>',
      to,
      subject: 'Internship Application Received - TechVaseegrah',
      html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Application Received</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Application Received!</h1>
    </div>
    
    <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-top: 0;">Hello ${userName},</h2>
        
        <p>Thank you for submitting your application for the <strong>${internshipType}</strong> internship.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #007bff;">
            <p style="margin: 0; font-size: 16px;">
                <strong>Next Step:</strong> Complete the payment of ₹100 to process your application.
            </p>
        </div>
        
        <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
            <p style="color: #666; font-size: 14px;">
                <strong>Application Type:</strong> ${internshipType}<br>
                <strong>Contact Number:</strong> ${whatsappNumber}<br>
                <strong>Payment Status:</strong> Pending
            </p>
        </div>
        
        <p>You will receive a separate email confirmation once your payment is successful.</p>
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

    console.log(`📨 Sending form submission notification to: ${to}`);
    const info = await emailTransporter.sendMail(mailOptions);
    console.log('✅ Form submission notification sent successfully:', info.messageId);
    return true;
  } catch (error: any) {
    console.error('❌ Failed to send form submission notification:', {
      error: error.message,
      code: error.code,
      to,
      userName
    });
    return false;
  }
}

export async function sendPaymentConfirmationEmail(
  to: string, 
  userName?: string,
  orderId?: string
): Promise<boolean> {
  try {
    const configValid = validateEmailConfig();
    if (!configValid) {
      console.error('❌ Email configuration is incomplete, cannot send email');
      return false;
    }
    
    const currentDate = new Date();
    const mailOptions = {
      from: process.env.FROM_EMAIL || '"TechVaseegrah" <noreply@techvaseegrah.com>',
      to,
      subject: 'Payment Confirmation - TechVaseegrah',
      text: `Dear ${userName || 'Customer'},

Your payment of ₹100 has been successfully processed.

Payment Details:
- Amount: ₹100
- Status: Completed
- Date: ${currentDate.toLocaleDateString('en-IN')}
- Time: ${currentDate.toLocaleTimeString('en-IN')}
${orderId ? `- Order ID: ${orderId}
` : ''}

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
                <strong>Your payment of ₹100 has been successfully processed.</strong>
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

    console.log(`📨 Attempting to send payment confirmation email to: ${to}`);
    const info = await emailTransporter.sendMail(mailOptions);
    console.log('✅ Payment confirmation email sent successfully:', info.messageId);
    return true;
  } catch (error: any) {
    console.error('❌ Failed to send payment confirmation email:', {
      error: error.message,
      code: error.code,
      to,
      userName
    });
    return false;
  }
}

export async function sendPaymentFailureNotification(
  to: string, 
  userName?: string
): Promise<boolean> {
  try {
    const configValid = validateEmailConfig();
    if (!configValid) {
      console.error('❌ Email configuration is incomplete, cannot send email');
      return false;
    }
    
    const currentDate = new Date();
    const mailOptions = {
      from: process.env.FROM_EMAIL || '"TechVaseegrah" <noreply@techvaseegrah.com>',
      to,
      subject: 'Payment Issue - TechVaseegrah',
      text: `Dear ${userName || 'Customer'},

We noticed that there was an issue with your recent payment of ₹100.

Please try making the payment again or contact our support team for assistance.

If you believe this is an error, please reach out to us immediately.

Best regards,
TechVaseegrah Team`,
      html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Issue</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #dc3545 0%, #bd2130 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Payment Issue Detected</h1>
    </div>
    
    <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="color: #333; margin-top: 0;">Hello ${userName || 'Valued Customer'},</h2>
        
        <div style="background-color: #f8d7da; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc3545;">
            <p style="margin: 0; font-size: 16px;">
                <strong>We noticed that there was an issue with your recent payment of ₹100.</strong>
            </p>
        </div>
        
        <p>Please try making the payment again or contact our support team for assistance.</p>
        
        <p>If you believe this is an error, please reach out to us immediately.</p>
        
        <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Issue Date:</strong> ${currentDate.toLocaleDateString('en-IN')}
            </p>
            <p style="color: #666; font-size: 14px; margin-bottom: 5px;">
                <strong>Issue Time:</strong> ${currentDate.toLocaleTimeString('en-IN')}
            </p>
        </div>
    </div>
    
    <div style="text-align: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px;">
            This is an automated notification email. Please do not reply.<br>
            © ${currentDate.getFullYear()} TechVaseegrah. All rights reserved.
        </p>
    </div>
</body>
</html>`,
    };

    console.log(`📨 Attempting to send payment failure notification to: ${to}`);
    const info = await emailTransporter.sendMail(mailOptions);
    console.log('✅ Payment failure notification sent successfully:', info.messageId);
    return true;
  } catch (error: any) {
    console.error('❌ Failed to send payment failure notification:', {
      error: error.message,
      code: error.code,
      to,
      userName
    });
    return false;
  }
}