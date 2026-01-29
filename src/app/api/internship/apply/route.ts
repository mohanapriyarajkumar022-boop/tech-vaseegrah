//src/app/api/internship/apply/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { db, InternshipApplication } from '@/lib/database';
import { uploadFile } from '@/lib/fileUpload';
import { errorResponse, successResponse } from '@/lib/errors';
import { sendFormSubmissionNotification } from '@/lib/email';
import { sendPaymentSuccessfulEmail } from '@/lib/mail';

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
    
    // Validate required fields
    if (!name || !email || !phone || !college || !course || !year || !skills) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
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

    // Validate email format
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email format' }),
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

    // Handle resume file upload
    let resumePath: string | undefined;
    const resumeFile = formData.get('resume') as File | null;
    
    if (resumeFile) {
      const uploadResult = await uploadFile(resumeFile, 'public/uploads/resumes');
      
      if (uploadResult.success && uploadResult.filePath) {
        resumePath = uploadResult.filePath;
      } else {
        return new Response(
          JSON.stringify({ error: uploadResult.error || 'Failed to upload resume file' }),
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
    }

    // Create new application with PENDING payment status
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
      internshipType: internshipType || 'general',
      resume: resumePath,
      // Always set to PENDING when form is submitted without payment
      paymentCompleted: false,
      paymentStatus: 'Pending',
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
      paymentStatus: newApplication.paymentStatus,
      submittedAt: newApplication.submittedAt
    });

    // Send form submission notification email
    try {
      await sendFormSubmissionNotification(
        email, 
        name, 
        internshipType || 'general', 
        whatsappNumber || phone
      );
      console.log('Form submission notification email sent to:', email);
    } catch (emailError) {
      console.error('Error sending form submission notification email:', emailError);
      // Don't fail the application submission if email fails
    }
    
    // Send confirmation email to student from company email
    try {
      const { sendPaymentSuccessfulEmail } = await import('@/lib/mail');
      await sendPaymentSuccessfulEmail(
        email, // TO: student's email from form
        name, // Student's name
        internshipType || 'General', // Internship type
        fromDate || 'TBD', // Start date
        toDate || 'TBD', // End date
        'Application Submitted', // Order ID placeholder
        whatsappNumber || phone // Contact number
      );
      console.log('Application confirmation email sent to student:', email);
    } catch (emailError) {
      console.error('Error sending application confirmation email to student:', emailError);
      // Don't fail the application submission if email fails
    }
    
    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Application submitted successfully',
        applicationId: newApplication.id,
        paymentStatus: 'Pending' // Inform frontend that payment is pending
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
    console.error('Error processing internship application:', error);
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

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;
    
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

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, paymentStatus, sendEmail = true } = body;
    
    if (!id || !paymentStatus) {
      return new Response(
        JSON.stringify({ error: 'Application ID and payment status are required' }),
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
    
    if (paymentStatus !== 'Pending' && paymentStatus !== 'Processing' && paymentStatus !== 'Paid' && paymentStatus !== 'Failed') {
      return new Response(
        JSON.stringify({ error: 'Invalid payment status. Must be "Pending", "Processing", "Paid", or "Failed"' }),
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
    
    // Get the current application data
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
    
    const paymentCompleted = paymentStatus === 'Paid';
    
    // Update the application's payment status
    const updatedApplication = await db.updateApplication(id, {
      paymentStatus,
      paymentCompleted
    });
    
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
    
    // Send email notification only if payment status is changing TO 'Paid' from a non-Paid status
    // AND sendEmail flag is true (default)
    if (paymentStatus === 'Paid' && currentApplication.paymentStatus !== 'Paid' && sendEmail) {
      try {
        await sendPaymentSuccessfulEmail(
          updatedApplication.email,
          updatedApplication.name,
          updatedApplication.internshipType || 'General',
          updatedApplication.fromDate || 'TBD',
          updatedApplication.toDate || 'TBD',
          'Status Update',
          updatedApplication.whatsappNumber || updatedApplication.phone
        );
        console.log('Payment confirmation email sent to:', updatedApplication.email);
      } catch (emailError) {
        console.error('Error sending payment confirmation email:', emailError);
        // Don't fail the payment status update if email fails
      }
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Payment status updated successfully',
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
    console.error('Error updating payment status:', error);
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

export async function GET(request: NextRequest) {
  try {
    console.log('=== GET /api/internship/apply called ===');
    console.log('Request URL:', request.url);
    
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const type = searchParams.get('type');
    
    console.log('Query params:', { email, type });
    
    let applicationsForDisplay;
    
    if (email && type) {
      // Filter applications by email and type
      console.log('Fetching applications with filters:', { email, type });
      let allApplications;
      try {
        console.log('Connecting to database...');
        allApplications = await db.getAllApplications();
        console.log('Successfully fetched', allApplications.length, 'applications from database');
      } catch (dbError) {
        console.error('Error fetching all applications from database:', dbError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch applications from database' }),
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
      
      console.log('Fetched', allApplications.length, 'applications with filters');
      const filteredApplications = allApplications.filter(app => 
        app.email === email && app.internshipType === type
      );
      
      console.log('Filtered to', filteredApplications.length, 'applications');
      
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
        submittedAt: app.submittedAt instanceof Date ? app.submittedAt.toISOString() : app.submittedAt,
        paymentStatus: app.paymentStatus
      }));
    } else {
      // Return all applications
      console.log('Fetching all applications...');
      let allApplications;
      try {
        console.log('Connecting to database...');
        allApplications = await db.getAllApplications();
        console.log('Successfully fetched', allApplications.length, 'applications from database');
        console.log('Sample application data:', JSON.stringify(allApplications[0], null, 2));
      } catch (dbError) {
        console.error('Error fetching all applications from database:', dbError);
        return new Response(
          JSON.stringify({ error: 'Failed to fetch applications from database' }),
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
      
      console.log('Fetched', allApplications.length, 'applications total');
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
        submittedAt: app.submittedAt instanceof Date ? app.submittedAt.toISOString() : app.submittedAt,
        paymentStatus: app.paymentStatus
      }));
    }

    console.log('Returning', applicationsForDisplay.length, 'applications');
    
    return new Response(
      JSON.stringify(applicationsForDisplay),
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
    console.error('=== ERROR in GET /api/internship/apply ===');
    console.error('Error:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : typeof error
    });
    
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

export async function OPTIONS(request: NextRequest) {
  return new Response(JSON.stringify({}), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, Cache-Control',
    },
  });
}