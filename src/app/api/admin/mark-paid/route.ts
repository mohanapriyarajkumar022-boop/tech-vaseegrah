// src/app/api/admin/mark-paid/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { sendPaymentSuccessfulEmail } from '@/lib/mail';

// The database import is already at the top of the file

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 Admin mark-paid API called');
    
    const body = await request.json();
    const { userId, userEmail, userName, amount = 100 } = body;

    // Validate required fields
    if (!userId && !userEmail) {
      console.error('❌ Validation failed: userId or userEmail is required');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Either userId or userEmail is required',
          details: 'Please provide either userId or userEmail'
        },
        { status: 400 }
      );
    }

    console.log('📋 Processing mark-paid request:', { userId, userEmail, userName });

    // Find user in database
    let application;
    if (userId) {
      // Assuming userId refers to the application ID
      application = await db.getApplicationById(userId);
    } else if (userEmail) {
      // Find the most recent application for the user
      const allApplications = await db.getAllApplications();
      const userApplications = allApplications.filter(app => app.email === userEmail);
      if (userApplications.length > 0) {
        // Sort by submission date (most recent first)
        userApplications.sort((a, b) => 
          new Date(b.submittedAt || 0).getTime() - new Date(a.submittedAt || 0).getTime()
        );
        application = userApplications[0];
      }
    }

    if (!application) {
      console.error(`❌ Application not found: userId=${userId}, userEmail=${userEmail}`);
      return NextResponse.json(
        { 
          success: false, 
          error: 'User not found',
          details: `User with ${userId ? 'ID=' + userId : 'email=' + userEmail} not found`
        },
        { status: 404 }
      );
    }

    console.log('👤 Application found:', { email: application.email, name: application.name, currentStatus: application.paymentStatus });
    
    let updatedApplication;

    // Check if already paid
    if (application.paymentStatus === 'Paid') {
      console.log('⚠️ Application already paid:', application.email);
      return NextResponse.json({
        success: true,
        alreadyPaid: true,
        message: 'User is already marked as paid',
        data: {
          userId: application.id,
          userEmail: application.email,
          userName: application.name,
          status: 'paid',
          timestamp: new Date().toISOString()
        }
      });
    }

    // Update the application status in database
    try {
      updatedApplication = await db.updateApplication(application.id, {
        paymentStatus: 'Paid',
        paymentCompleted: true
      });
      
      if (!updatedApplication) {
        console.error('❌ Failed to update application status in database');
        return NextResponse.json(
          { 
            success: false, 
            error: 'Failed to update application status',
            details: 'Database update failed',
            emailSent: false
          },
          { status: 500 }
        );
      }
    } catch (dbError) {
      console.error('❌ Database error when updating application status:', dbError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Database error occurred',
          details: 'Failed to update application in database',
          emailSent: false
        },
        { status: 500 }
      );
    }
    
    // 🔥 Send payment confirmation email
    console.log('📨 Attempting to send email to:', application.email);
    const emailSent = await sendPaymentSuccessfulEmail(
      application.email,
      application.name,
      application.internshipType || 'General',
      application.fromDate || 'TBD',
      application.toDate || 'TBD',
      'Manual Payment',
      application.whatsappNumber || application.phone
    );

    if (!emailSent) {
      console.error('❌ Email sending failed for:', application.email);
      // Note: We still return success since the payment status was updated
      return NextResponse.json(
        { 
          success: true, 
          message: 'Payment status updated successfully but email failed',
          emailSent: false,
          details: 'Payment status updated but email service failed'
        },
        { status: 200 }
      );
    }

    console.log('✅ Successfully marked as paid and email sent to:', application.email);

    return NextResponse.json({
      success: true,
      emailSent: true,
      message: 'User marked as paid and confirmation email sent successfully',
      data: {
        userId: application.id,
        userEmail: application.email,
        userName: application.name,
        status: 'paid',
        amount: amount,
        timestamp: new Date().toISOString(),
        emailDetails: {
          to: application.email,
          sentAt: new Date().toISOString()
        }
      }
    });

  } catch (error: any) {
    console.error('❌ Admin mark paid error:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to mark as paid',
        details: error.message || 'Internal server error',
        emailSent: false
      },
      { status: 500 }
    );
  }
}

// Optional: GET endpoint to fetch users
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    // Fetch applications from database
    let allApplications = await db.getAllApplications();
    
    if (status) {
      allApplications = allApplications.filter(app => app.paymentStatus === status);
    }
    
    // Map to the expected format
    const applicationsWithStatus = allApplications.map(app => ({
      id: app.id,
      email: app.email,
      name: app.name,
      status: app.paymentStatus,
      amount: 100, // Assuming fixed amount
      date: app.submittedAt
    }));
    
    return NextResponse.json({
      success: true,
      data: {
        users: applicationsWithStatus,
        total: applicationsWithStatus.length,
        pending: applicationsWithStatus.filter(u => u.status === 'Pending').length,
        paid: applicationsWithStatus.filter(u => u.status === 'Paid').length
      }
    });
  } catch (error: any) {
    console.error('GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}