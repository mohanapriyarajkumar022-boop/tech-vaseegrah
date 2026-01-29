import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { sendPaymentSuccessfulEmail } from '@/lib/mail';

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, paymentStatus } = body;

    // Validate required fields
    if (!id || !paymentStatus) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Application ID and payment status are required' 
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

    // Get the current application to check if status is changing to 'Paid'
    const currentApplication = await db.getApplicationById(id);
    if (!currentApplication) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Application not found' 
        },
        { status: 404 }
      );
    }

    // Update the application status
    const updatedApplication = await db.updateApplication(id, {
      paymentStatus,
      paymentCompleted: paymentStatus === 'Paid'
    });

    if (!updatedApplication) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to update application' 
        },
        { status: 500 }
      );
    }

    // Send email notification only if payment status is changing TO 'Paid' from a non-Paid status
    if (paymentStatus === 'Paid' && currentApplication.paymentStatus !== 'Paid') {
      try {
        await sendPaymentSuccessfulEmail(
          updatedApplication.email,
          updatedApplication.name,
          updatedApplication.internshipType || 'General',
          updatedApplication.fromDate || 'TBD',
          updatedApplication.toDate || 'TBD',
          'Admin Updated',
          updatedApplication.whatsappNumber || updatedApplication.phone
        );
        console.log('Payment confirmation email sent to:', updatedApplication.email);
      } catch (emailError) {
        console.error('Error sending payment confirmation email:', emailError);
        // Don't fail the status update if email fails
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Payment status updated successfully',
      application: updatedApplication
    });
  } catch (error: any) {
    console.error('Error updating payment status:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

