// src/app/api/internship/save-pending/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

// Create proper database service if it doesn't exist
interface InternshipApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  course: string;
  year: string;
  skills: string;
  experience: string;
  portfolio: string;
  linkedin: string;
  internshipType: string;
  internshipDuration: string;
  fromDate: string;
  toDate: string;
  resume: string | null;
  submittedAt: Date;
  paymentCompleted: boolean;
  paymentStatus: 'Pending' | 'Completed' | 'Failed';
}

// Mock database functions - replace with your actual implementation
const mockDatabase = {
  getAllApplications: async (): Promise<InternshipApplication[]> => {
    // This should be replaced with your actual database query
    return [];
  },

  updateApplication: async (id: string, data: Partial<InternshipApplication>): Promise<InternshipApplication> => {
    // This should be replaced with your actual database update
    return { ...data, id } as InternshipApplication;
  },

  createApplication: async (data: Omit<InternshipApplication, 'id' | 'submittedAt'>): Promise<InternshipApplication> => {
    // This should be replaced with your actual database create
    return {
      ...data,
      id: randomUUID(),
      submittedAt: new Date()
    } as InternshipApplication;
  }
};

// File upload utility
async function uploadFile(file: File, uploadDir: string): Promise<{ success: boolean; filePath?: string; error?: string }> {
  try {
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    // Validate file type (allow PDF, DOC, DOCX)
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      return { success: false, error: 'Invalid file type. Please upload PDF, DOC, or DOCX files only.' };
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      return { success: false, error: 'File size exceeds 5MB limit.' };
    }

    // Create unique filename
    const fileExtension = path.extname(file.name) || '.pdf';
    const uniqueFilename = `${randomUUID()}${fileExtension}`;
    
    // Ensure upload directory exists
    const uploadPath = path.join(process.cwd(), uploadDir);
    await mkdir(uploadPath, { recursive: true });

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save file
    const filePath = path.join(uploadDir, uniqueFilename);
    const fullPath = path.join(process.cwd(), filePath);
    
    await writeFile(fullPath, buffer);

    // Return relative path for database storage
    return { 
      success: true, 
      filePath: `/uploads/resumes/${uniqueFilename}` 
    };

  } catch (error) {
    console.error('File upload error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to upload file' 
    };
  }
}

// Helper functions for responses
const successResponse = (data: any, status = 200) => {
  return new Response(JSON.stringify(data), {
    status: status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
};

const errorResponse = (message: string, status = 400) => {
  return new Response(JSON.stringify({ error: message }), {
    status: status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // Extract form fields with proper type casting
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
      return errorResponse('Missing required fields. Please fill in all required information.', 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return errorResponse('Invalid email format. Please enter a valid email address.', 400);
    }

    // Validate phone number (basic validation)
    const phoneRegex = /^[0-9+\-\s()]{10,}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      return errorResponse('Invalid phone number. Please enter a valid phone number.', 400);
    }

    // Validate dates
    if (new Date(fromDate) > new Date(toDate)) {
      return errorResponse('From date cannot be after To date', 400);
    }

    // Handle resume file upload
    let resumePath: string | null = null;
    const resumeFile = formData.get('resume') as File | null;
    
    if (resumeFile && resumeFile.size > 0 && resumeFile.name) {
      const uploadResult = await uploadFile(resumeFile, 'public/uploads/resumes');
      
      if (uploadResult.success && uploadResult.filePath) {
        resumePath = uploadResult.filePath;
      } else {
        return errorResponse(uploadResult.error || 'Failed to upload resume file. Please try again.', 400);
      }
    } else {
      return errorResponse('Resume file is required', 400);
    }

    // Check if an application with this email and type already exists with pending status
    const allApplications = await mockDatabase.getAllApplications();
    const existingPendingApplication = allApplications.find(app => 
      app.email === email && 
      app.internshipType === internshipType && 
      app.paymentStatus === 'Pending'
    );

    if (existingPendingApplication) {
      // Update the existing pending application
      const updatedApplication = await mockDatabase.updateApplication(existingPendingApplication.id, {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        college: college.trim(),
        course: course.trim(),
        year: year.trim(),
        skills: skills.trim(),
        experience: (experience || '').trim(),
        portfolio: (portfolio || '').trim(),
        linkedin: (linkedin || '').trim(),
        internshipDuration: internshipDuration.trim(),
        fromDate: fromDate.trim(),
        toDate: toDate.trim(),
        resume: resumePath,
        submittedAt: new Date(),
        paymentCompleted: false,
        paymentStatus: 'Pending' as const
      });

      return successResponse({
        success: true,
        message: 'Application updated successfully',
        applicationId: existingPendingApplication.id,
        paymentStatus: 'Pending',
        data: {
          id: updatedApplication.id,
          name: updatedApplication.name,
          email: updatedApplication.email,
          internshipType: updatedApplication.internshipType
        }
      });
    } else {
      // Create new application with pending payment status
      const newApplicationData: Omit<InternshipApplication, 'id' | 'submittedAt'> = {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        college: college.trim(),
        course: course.trim(),
        year: year.trim(),
        skills: skills.trim(),
        experience: (experience || '').trim(),
        portfolio: (portfolio || '').trim(),
        linkedin: (linkedin || '').trim(),
        internshipDuration: internshipDuration.trim(),
        fromDate: fromDate.trim(),
        toDate: toDate.trim(),
        internshipType: internshipType.trim(),
        resume: resumePath,
        paymentCompleted: false,
        paymentStatus: 'Pending' as const
      };

      // Save to database
      const savedApplication = await mockDatabase.createApplication(newApplicationData);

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
        paymentStatus: 'Pending',
        data: {
          id: savedApplication.id,
          name: savedApplication.name,
          email: savedApplication.email,
          internshipType: savedApplication.internshipType
        }
      });
    }
  } catch (error) {
    console.error('Error processing internship application:', error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      return errorResponse(`Internal server error: ${error.message}`, 500);
    }
    
    return errorResponse('Internal server error. Please try again later.', 500);
  }
}

// Add OPTIONS method for CORS preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}