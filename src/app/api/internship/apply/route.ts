//src/app/api/internship/apply/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { db, InternshipApplication } from '@/lib/database';
import { uploadFile } from '@/lib/fileUpload';
import { ValidationError, errorResponse, successResponse } from '@/lib/errors';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // Extract form fields
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const college = formData.get('college') as string;
    const course = formData.get('course') as string;
    const year = formData.get('year') as string;
    const skills = formData.get('skills') as string;
    const experience = formData.get('experience') as string;
    const portfolio = formData.get('portfolio') as string;
    const linkedin = formData.get('linkedin') as string;
    const whatsappNumber = formData.get('whatsappNumber') as string;
    const internshipDuration = formData.get('internshipDuration') as string;
    const fromDate = formData.get('fromDate') as string;
    const toDate = formData.get('toDate') as string;
    const internshipType = formData.get('internshipType') as string;
    const paymentCompleted = formData.get('paymentCompleted') === 'true';
    
    // Validate required fields
    if (!name || !email || !phone || !college || !course || !year || !skills) {
      return errorResponse('Missing required fields', 400);
    }

    // Validate email format
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      return errorResponse('Invalid email format', 400);
    }

    // Don't require payment to be completed before saving the application
    // Payment will be handled separately after form submission

    // Handle resume file upload
    let resumePath: string | undefined;
    const resumeFile = formData.get('resume') as File | null;
    
    if (resumeFile) {
      const uploadResult = await uploadFile(resumeFile, 'public/uploads/resumes');
      
      if (uploadResult.success && uploadResult.filePath) {
        resumePath = uploadResult.filePath;
      } else {
        return errorResponse(uploadResult.error || 'Failed to upload resume file', 400);
      }
    }

    // Create new application
    const newApplication: InternshipApplication = {
      id: randomUUID(),
      name,
      email,
      phone,
      college,
      course,
      year,
      skills,
      experience: experience || '',
      portfolio: portfolio || '',
      linkedin: linkedin || '',
      whatsappNumber: whatsappNumber || '',
      internshipDuration: internshipDuration || '',
      fromDate: fromDate || '',
      toDate: toDate || '',
      internshipType,
      resume: resumePath,
      paymentCompleted: paymentCompleted,
      paymentStatus: paymentCompleted ? 'Paid' : 'Pending',
      submittedAt: new Date()
    };

    // Save to database
    await db.createApplication({
      name: newApplication.name,
      email: newApplication.email,
      phone: newApplication.phone,
      college: newApplication.college,
      course: newApplication.course,
      year: newApplication.year,
      skills: newApplication.skills,
      experience: newApplication.experience,
      portfolio: newApplication.portfolio,
      linkedin: newApplication.linkedin,
      whatsappNumber: newApplication.whatsappNumber,
      internshipDuration: newApplication.internshipDuration,
      fromDate: newApplication.fromDate,
      toDate: newApplication.toDate,
      internshipType: newApplication.internshipType,
      resume: newApplication.resume,
      paymentCompleted: newApplication.paymentCompleted,
      paymentStatus: newApplication.paymentStatus
    });

    console.log('New application received:', {
      id: newApplication.id,
      name: newApplication.name,
      email: newApplication.email,
      internshipType: newApplication.internshipType,
      submittedAt: newApplication.submittedAt
    });

    // Send form submission notification email
    try {
      const { sendFormSubmissionNotification } = await import('@/lib/utils');
      await sendFormSubmissionNotification(email, name, internshipType, whatsappNumber || phone);
      console.log('Form submission notification email sent to:', email);
    } catch (emailError) {
      console.error('Error sending form submission notification email:', emailError);
      // Don't fail the application submission if email fails
    }
    
    // Return success response
    return successResponse({
      success: true,
      message: 'Application submitted successfully',
      applicationId: newApplication.id
    });
  } catch (error) {
    console.error('Error processing internship application:', error);
    return errorResponse('Internal server error', 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;
    
    if (!id) {
      return errorResponse('Application ID is required', 400);
    }
    
    // Update the application
    const { db } = await import('@/lib/database');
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

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, paymentStatus } = body;
    
    if (!id || !paymentStatus) {
      return errorResponse('Application ID and payment status are required', 400);
    }
    
    if (paymentStatus !== 'Pending' && paymentStatus !== 'Processing' && paymentStatus !== 'Paid' && paymentStatus !== 'Failed') {
      return errorResponse('Invalid payment status. Must be "Pending", "Processing", "Paid", or "Failed"', 400);
    }
    
    // Update the application's payment status
    const { db } = await import('@/lib/database');
    const updatedApplication = await db.updateApplication(id, {
      paymentStatus,
      paymentCompleted: paymentStatus === 'Paid'
    });
    
    if (!updatedApplication) {
      return errorResponse('Application not found', 404);
    }
    
    return successResponse({
      success: true,
      message: 'Payment status updated successfully',
      application: updatedApplication
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    return errorResponse('Internal server error', 500);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const type = searchParams.get('type');
    
    let applicationsForDisplay;
    
    if (email && type) {
      // Filter applications by email and type
      const allApplications = await db.getAllApplications();
      const filteredApplications = allApplications.filter(app => 
        app.email === email && app.internshipType === type
      );
      
      applicationsForDisplay = filteredApplications.map((app: InternshipApplication) => ({
        id: app.id,
        name: app.name,
        email: app.email,
        phone: app.phone,
        college: app.college,
        course: app.course,
        year: app.year,
        skills: app.skills,
        experience: app.experience,
        portfolio: app.portfolio,
        linkedin: app.linkedin,
        whatsappNumber: app.whatsappNumber,
        internshipDuration: app.internshipDuration,
        fromDate: app.fromDate,
        toDate: app.toDate,
        internshipType: app.internshipType,
        submittedAt: app.submittedAt,
        paymentStatus: app.paymentStatus
      }));
    } else {
      // Return all applications (in a real app, you'd have proper authentication/authorization)
      // For security reasons, you might want to remove sensitive data before returning
      const allApplications = await db.getAllApplications();
      applicationsForDisplay = allApplications.map((app: InternshipApplication) => ({
        id: app.id,
        name: app.name,
        email: app.email,
        phone: app.phone,
        college: app.college,
        course: app.course,
        year: app.year,
        skills: app.skills,
        experience: app.experience,
        portfolio: app.portfolio,
        linkedin: app.linkedin,
        whatsappNumber: app.whatsappNumber,
        internshipDuration: app.internshipDuration,
        fromDate: app.fromDate,
        toDate: app.toDate,
        internshipType: app.internshipType,
        submittedAt: app.submittedAt,
        paymentStatus: app.paymentStatus
      }));
    }

    return successResponse(applicationsForDisplay);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return errorResponse('Internal server error', 500);
  }
}