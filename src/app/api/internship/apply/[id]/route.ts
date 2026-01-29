// src/app/api/internship/apply/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { sendPaymentConfirmationEmail } from '@/lib/email';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Application ID is required' }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        }
      );
    }

    const application = await db.getApplicationById(id);

    if (!application) {
      return new Response(
        JSON.stringify({ error: 'Application not found' }),
        {
          status: 404,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        }
      );
    }

    return new Response(
      JSON.stringify(application),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      }
    );
  } catch (error) {
    console.error('Error fetching application:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Application ID is required' }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        }
      );
    }

    // Extract update data from body
    const { paymentStatus, paymentCompleted, ...otherUpdates } = body;

    // Get current application
    const currentApplication = await db.getApplicationById(id);
    if (!currentApplication) {
      return new Response(
        JSON.stringify({ error: 'Application not found' }),
        {
          status: 404,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        }
      );
    }

    // Prepare update object
    const updateData: any = {};
    
    if (paymentStatus !== undefined) {
      updateData.paymentStatus = paymentStatus;
    }
    
    if (paymentCompleted !== undefined) {
      updateData.paymentCompleted = paymentCompleted;
    }
    
    // Include any other updates
    Object.assign(updateData, otherUpdates);

    // Update the application
    const updatedApplication = await db.updateApplication(id, updateData);

    if (!updatedApplication) {
      return new Response(
        JSON.stringify({ error: 'Application not found' }),
        {
          status: 404,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        }
      );
    }

    // Send payment confirmation email if status changed to Paid
    const wasPaidBefore = currentApplication.paymentStatus === 'Paid';
    const isPaidNow = paymentStatus === 'Paid' || (paymentCompleted === true && paymentStatus !== 'Failed');
    
    if (isPaidNow && !wasPaidBefore) {
      try {
        await sendPaymentConfirmationEmail(
          updatedApplication.email,
          updatedApplication.name
        );
        console.log('Admin-triggered payment confirmation email sent to:', updatedApplication.email);
      } catch (emailError) {
        console.error('Error sending payment confirmation email:', emailError);
        // Don't fail the update if email fails
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Application updated successfully',
        application: updatedApplication
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      }
    );
  } catch (error) {
    console.error('Error updating application:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Application ID is required' }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        }
      );
    }

    // Get current application
    const currentApplication = await db.getApplicationById(id);
    if (!currentApplication) {
      return new Response(
        JSON.stringify({ error: 'Application not found' }),
        {
          status: 404,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        }
      );
    }

    // Update the application with all provided data
    const updatedApplication = await db.updateApplication(id, body);

    if (!updatedApplication) {
      return new Response(
        JSON.stringify({ error: 'Application not found' }),
        {
          status: 404,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          }
        }
      );
    }

    // Check if payment status changed to Paid
    const wasPaidBefore = currentApplication.paymentStatus === 'Paid';
    const isPaidNow = body.paymentStatus === 'Paid' || 
                     (body.paymentCompleted === true && body.paymentStatus !== 'Failed');
    
    if (isPaidNow && !wasPaidBefore) {
      try {
        await sendPaymentConfirmationEmail(
          updatedApplication.email,
          updatedApplication.name
        );
        console.log('Admin-triggered payment confirmation email sent to:', updatedApplication.email);
      } catch (emailError) {
        console.error('Error sending payment confirmation email:', emailError);
        // Don't fail the update if email fails
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Application updated successfully',
        application: updatedApplication
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      }
    );
  } catch (error) {
    console.error('Error updating application:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      }
    );
  }
}