// src/app/api/internship/save-pending/route.ts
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
    const internshipType = formData.get('internshipType') as string;
    
    // Extract additional required fields
    const internshipDuration = formData.get('internshipDuration') as string;
    const fromDate = formData.get('fromDate') as string;
    const toDate = formData.get('toDate') as string;
    
    // Validate required fields (excluding payment for pending applications)
    if (!name || !email || !phone || !college || !course || !year || !skills || !internshipDuration || !fromDate || !toDate) {
      return errorResponse('Missing required fields', 400);
    }

    // Validate email format
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      return errorResponse('Invalid email format', 400);
    }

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

    // Check if an application with this email and type already exists with pending status
    const allApplications = await db.getAllApplications();
    const existingPendingApplication = allApplications.find(app => 
      app.email === email && 
      app.internshipType === internshipType && 
      app.paymentStatus === 'Pending'
    );

    if (existingPendingApplication) {
      // Update the existing pending application
      const updatedApplication = await db.updateApplication(existingPendingApplication.id, {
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
        internshipDuration: internshipDuration || '',
        fromDate: fromDate || '',
        toDate: toDate || '',
        resume: resumePath,
        submittedAt: new Date()
      });

      return successResponse({
        success: true,
        message: 'Application updated successfully',
        applicationId: existingPendingApplication.id,
        paymentStatus: 'Pending'
      });
    } else {
      // Create new application with pending payment status
      const newApplication: Omit<InternshipApplication, 'id' | 'submittedAt'> = {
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
        internshipDuration: internshipDuration || '',
        fromDate: fromDate || '',
        toDate: toDate || '',
        internshipType,
        resume: resumePath,
        paymentCompleted: false, // Payment is pending
        paymentStatus: 'Pending'
      };

      // Save to database
      const savedApplication = await db.createApplication(newApplication);

      console.log('New pending application saved:', {
        id: savedApplication.id,
        name: savedApplication.name,
        email: savedApplication.email,
        internshipType: savedApplication.internshipType,
        paymentStatus: savedApplication.paymentStatus
      });

      return successResponse({
        success: true,
        message: 'Application saved successfully with pending payment',
        applicationId: savedApplication.id,
        paymentStatus: 'Pending'
      });
    }
  } catch (error) {
    console.error('Error processing internship application:', error);
    return errorResponse('Internal server error', 500);
  }
}