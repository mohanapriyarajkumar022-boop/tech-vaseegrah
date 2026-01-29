import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { sendBulkPaymentConfirmations, Student } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { applications, paymentStatus } = body;

    // Validate required fields
    if (!applications || !Array.isArray(applications) || applications.length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Applications array is required and must not be empty' 
        },
        { status: 400 }
      );
    }

    if (!paymentStatus) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Payment status is required' 
        },
        { status: 400 }
      );
    }

    // Validate payment status
    const validStatuses = ['Pending', 'Processing', 'Paid', 'Failed'];
    if (!validStatuses.includes(paymentStatus)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid payment status. Must be one of: Pending, Processing, Paid, Failed' 
        },
        { status: 400 }
      );
    }

    // Process each application
    const results = [];
    const studentsForEmail: Student[] = [];

    for (const appData of applications) {
      const { id } = appData;
      
      if (!id) {
        results.push({
          id: appData.id,
          success: false,
          error: 'Application ID is required'
        });
        continue;
      }

      // Get the current application to check if status is changing to 'Paid'
      const currentApplication = await db.getApplicationById(id);
      if (!currentApplication) {
        results.push({
          id,
          success: false,
          error: 'Application not found'
        });
        continue;
      }

      // Update the application status
      const updatedApplication = await db.updateApplication(id, {
        paymentStatus,
        paymentCompleted: paymentStatus === 'Paid'
      });

      if (!updatedApplication) {
        results.push({
          id,
          success: false,
          error: 'Failed to update application'
        });
        continue;
      }

      // If payment status is changing TO 'Paid' from a non-Paid status, add to email list
      if (paymentStatus === 'Paid' && currentApplication.paymentStatus !== 'Paid') {
        studentsForEmail.push({
          id: updatedApplication.id,
          email: updatedApplication.email,
          name: updatedApplication.name,
          internshipName: updatedApplication.internshipType || 'General'
        });
      }

      results.push({
        id,
        success: true,
        message: 'Application updated successfully',
        application: updatedApplication
      });
    }

    // Send bulk payment confirmations if any students need to be notified
    let emailResults: { success: boolean; messageId?: string; email: string; error?: string }[] = [];
    if (studentsForEmail.length > 0) {
      try {
        console.log(`📧 Sending bulk payment confirmations to ${studentsForEmail.length} students...`);
        emailResults = await sendBulkPaymentConfirmations(studentsForEmail);
        
        console.log('✅ Bulk email sending completed');
      } catch (emailError) {
        console.error('❌ Error sending bulk payment confirmations:', emailError);
        // Don't fail the entire operation if emails fail
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${applications.length} applications. ${results.filter(r => r.success).length} succeeded.`,
      results,
      emailResults
    });

  } catch (error: any) {
    console.error('Error in bulk payment status update:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        message: error.message 
      },
      { status: 500 }
    );
  }
}