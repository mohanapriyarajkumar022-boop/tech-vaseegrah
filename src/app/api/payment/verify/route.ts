//src/public/api/payment/verify/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature } from '@/lib/payment/razorpay';
import { sendPaymentSuccessfulEmail } from '@/lib/mail';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing required payment verification fields' },
        { status: 400 }
      );
    }

    // Verify the payment signature with Razorpay
    const isValidPayment = verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    if (isValidPayment) {
      // Import database
      const { db } = await import('@/lib/database');
      
      let updatedApplication = null;
      let userEmail = '';
      let userName = '';
      
      // Try to get order details from Razorpay to find the application
      try {
        const orderDetailsResponse = await fetch(
          `https://api.razorpay.com/v1/orders/${razorpay_order_id}`, 
          {
            headers: {
              'Authorization': `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')}`,
              'Content-Type': 'application/json'
            }
          }
        );
        
        if (orderDetailsResponse.ok) {
          const orderDetails = await orderDetailsResponse.json();
          const applicationId = orderDetails.notes?.applicationId;
          const email = orderDetails.notes?.email;
          const type = orderDetails.notes?.type;
              
          if (applicationId) {
            // Update the specific application by ID
            updatedApplication = await db.updateApplication(applicationId, {
              paymentCompleted: true,
              paymentStatus: 'Paid'
            });
            
            if (updatedApplication) {
              userEmail = updatedApplication.email;
              userName = updatedApplication.name;
            }
          } else if (email && type) {
            // Find the most recent pending application matching the email and type
            const allApplications = await db.getAllApplications();
            const matchingApplications = allApplications.filter(app => 
              app.email === email && 
              app.internshipType === type && 
              app.paymentStatus === 'Pending'
            );
                
            // Sort by submission date (newest first)
            matchingApplications.sort((a, b) => 
              new Date(b.submittedAt || 0).getTime() - new Date(a.submittedAt || 0).getTime()
            );
                
            // Update the most recent pending application
            if (matchingApplications.length > 0) {
              const appToUpdate = matchingApplications[0];
              updatedApplication = await db.updateApplication(appToUpdate.id, {
                paymentCompleted: true,
                paymentStatus: 'Paid'
              });
              
              if (updatedApplication) {
                userEmail = updatedApplication.email;
                userName = updatedApplication.name;
              }
            }
          }
        }
      } catch (error) {
        console.error('Error fetching order details from Razorpay:', error);
        
        // Fallback: Find any pending application and update it
        const allApplications = await db.getAllApplications();
        const pendingApplications = allApplications.filter(app => 
          app.paymentStatus === 'Pending'
        );
        
        // Sort by submission date (newest first)
        pendingApplications.sort((a, b) => 
          new Date(b.submittedAt || 0).getTime() - new Date(a.submittedAt || 0).getTime()
        );
        
        // Update the most recent pending application
        if (pendingApplications.length > 0) {
          const appToUpdate = pendingApplications[0];
          updatedApplication = await db.updateApplication(appToUpdate.id, {
            paymentCompleted: true,
            paymentStatus: 'Paid'
          });
          
          if (updatedApplication) {
            userEmail = updatedApplication.email;
            userName = updatedApplication.name;
          }
        }
      }
      
      // Send payment confirmation email
      if (userEmail && updatedApplication) {
        try {
          await sendPaymentSuccessfulEmail(
            userEmail, 
            userName, 
            updatedApplication.internshipType || 'General',
            updatedApplication.fromDate || 'TBD',
            updatedApplication.toDate || 'TBD',
            razorpay_order_id,
            updatedApplication.whatsappNumber || updatedApplication.phone
          );
          console.log('Payment confirmation email sent to:', userEmail);
        } catch (emailError) {
          console.error('Error sending payment confirmation email:', emailError);
          // Don't fail the payment verification if email fails
        }
      }
      
      return NextResponse.json({
        success: true,
        message: 'Payment verified successfully',
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        email: userEmail,
        paymentStatus: 'Paid'
      });
    } else {
      // Payment verification failed
      return NextResponse.json(
        { 
          success: false,
          error: 'Payment verification failed' 
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

// Endpoint to create a Razorpay order
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const type = searchParams.get('type');
    const applicationId = searchParams.get('applicationId');
    
    // Validate required parameters
    if (!email || !type) {
      console.error('Missing required parameters:', { email, type, applicationId });
      return NextResponse.json(
        { error: 'Email and type are required parameters' },
        { status: 400 }
      );
    }
    
    // Create a new order with Razorpay
    const orderData = {
      amount: 10000, // Amount in paise (₹100)
      currency: 'INR',
      notes: {
        purpose: 'Internship Application Fee',
        email: email,
        type: type,
        applicationId: applicationId || ''
      }
    };
    
    console.log('Creating order with data:', orderData);

    try {
      const { createRazorpayOrder } = await import('@/lib/payment/razorpay');
      const order = await createRazorpayOrder(orderData);
      
      console.log('Order created:', { orderId: order.id, amount: order.amount, currency: order.currency });
      
      if (!order.id || !order.amount || !order.currency) {
        console.error('Invalid order object received from createRazorpayOrder:', order);
        return NextResponse.json(
          { error: 'Invalid order data' },
          { status: 500 }
        );
      }
      
      return NextResponse.json({
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        description: 'Internship Application Fee'
      });
    } catch (error: any) {
      console.error('Error creating Razorpay order:', error);
      
      return NextResponse.json(
        { error: error.message || 'Failed to create payment order' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Error in GET request:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create payment order' },
      { status: 500 }
    );
  }
}