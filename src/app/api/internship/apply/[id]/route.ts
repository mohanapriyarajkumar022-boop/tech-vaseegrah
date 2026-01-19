// src/app/api/internship/apply/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { errorResponse, successResponse } from '@/lib/errors';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id) {
      return errorResponse('Application ID is required', 400);
    }

    const application = await db.getApplicationById(id);

    if (!application) {
      return errorResponse('Application not found', 404);
    }

    return successResponse(application);
  } catch (error) {
    console.error('Error fetching application:', error);
    return errorResponse('Internal server error', 500);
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
      return errorResponse('Application ID is required', 400);
    }

    // Extract update data from body
    const { paymentStatus, paymentCompleted, ...otherUpdates } = body;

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
      return errorResponse('Application not found', 404);
    }

    return successResponse({
      success: true,
      message: 'Application updated successfully',
      application: updatedApplication
    });
  } catch (error) {
    console.error('Error updating application:', error);
    return errorResponse('Internal server error', 500);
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
      return errorResponse('Application ID is required', 400);
    }

    // Update the application with all provided data
    const updatedApplication = await db.updateApplication(id, body);

    if (!updatedApplication) {
      return errorResponse('Application not found', 404);
    }

    return successResponse({
      success: true,
      message: 'Application updated successfully',
      application: updatedApplication
    });
  } catch (error) {
    console.error('Error updating application:', error);
    return errorResponse('Internal server error', 500);
  }
}