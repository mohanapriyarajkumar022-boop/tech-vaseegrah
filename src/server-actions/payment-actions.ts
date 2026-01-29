'use server';

import { sendPaymentConfirmationEmail } from '@/lib/email';
import { db } from '@/lib/database';

export async function markAsPaidManually(
  userEmail: string,
  userName?: string
) {
  try {
    if (!userEmail) {
      return { success: false, error: 'Email is required' };
    }

    // ✅ Fetch user
    // Find application by email in the database
    const applications = await db.getAllApplications();
    const application = applications.find(app => app.email === userEmail);
    
    if (!application) {
      return { success: false, error: 'User not found' };
    }

    if (application.paymentStatus === 'Paid') {
      return {
        success: true,
        alreadyPaid: true,
        message: 'User already paid',
      };
    }

    const finalUserName = userName ?? application.name ?? 'User';

    // ✅ Send email
    const emailSent = await sendPaymentConfirmationEmail(
      application.email,
      finalUserName
    );

    if (!emailSent) {
      return {
        success: false,
        error: 'Email sending failed',
      };
    }

    // ✅ Update DB
    await db.updateApplication(application.id, {
      paymentStatus: 'Paid',
      paymentCompleted: true,
    });

    return {
      success: true,
      emailSent: true,
      message: 'Payment marked as paid successfully',
    };

  } catch (error: any) {
    console.error('❌ Server action error:', error);
    return {
      success: false,
      error: 'Internal server error',
    };
  }
}

export async function sendTestEmail(email: string, name?: string) {
  try {
    if (!email) {
      return { success: false, error: 'Email is required' };
    }

    const finalName = name ?? 'User';

    const emailSent = await sendPaymentConfirmationEmail(
      email,
      finalName
    );

    if (!emailSent) {
      return { success: false, error: 'Email failed' };
    }

    return {
      success: true,
      message: 'Test email sent successfully',
    };

  } catch (error: any) {
    return {
      success: false,
      error: 'Failed to send test email',
    };
  }
}

export async function getPendingUsers() {
  try {
    const applications = await db.getAllApplications();
    const pendingApplications = applications.filter(app => app.paymentStatus === 'Pending');

    return {
      success: true,
      data: pendingApplications,
      count: pendingApplications.length,
    };

  } catch (error: any) {
    console.error('❌ Fetch users error:', error);
    return {
      success: false,
      data: [],
      error: 'Failed to fetch users',
    };
  }
}
