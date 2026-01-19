// src/app/api/payment/order/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature, createRazorpayOrder, fetchPaymentDetails } from '@/lib/payment/razorpay';

export async function POST(request: NextRequest) {
  try {
    const { email, type, applicationId } = await request.json();
    
    console.log('Received payment request:', { email, type, applicationId });

    // Validate required parameters
    if (!email || !type) {
      console.error('Missing required parameters:', { email, type });
      return NextResponse.json(
        { success: false, error: 'Missing required parameters: email and type' },
        { status: 400 }
      );
    }

    // Generate a short receipt ID (max 40 characters)
    const timestamp = Date.now();
    const shortId = Math.random().toString(36).substring(2, 8); // 6 character random string
    const receipt = `rcpt_${timestamp}_${shortId}`; // Format: rcpt_1700000000000_abc123 (typically ~25 chars)
    
    console.log('Generated receipt ID:', receipt);
    console.log('Receipt length:', receipt.length);

    // Create a new order with Razorpay
    const orderData = {
      amount: 100, // Amount in paise (₹1 = 100 paise) - Updated as per project requirements
      currency: 'INR',
      receipt: receipt, // Short receipt ID
      notes: {
        purpose: 'Internship Application Fee',
        email: email,
        type: type,
        applicationId: applicationId || '',
        timestamp: new Date().toISOString()
      }
    };
    
    console.log('Creating order with data:', {
      amount: orderData.amount,
      currency: orderData.currency,
      receipt: orderData.receipt,
      notes: orderData.notes
    });
    
    console.log('Using Razorpay key:', process.env.RAZORPAY_KEY_ID ? 'Key ID exists' : 'Key ID missing');
    console.log('Using Razorpay secret:', process.env.RAZORPAY_KEY_SECRET ? 'Secret exists' : 'Secret missing');

    try {
      const order = await createRazorpayOrder(orderData);
      
      console.log('✅ Order created successfully:', { 
        orderId: order.id, 
        amount: order.amount, 
        currency: order.currency,
        status: order.status,
        receipt: order.receipt,
        receiptLength: order.receipt?.length || 0
      });
      
      if (!order.id || !order.amount || !order.currency) {
        console.error('❌ Invalid order object received from createRazorpayOrder:', order);
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid order data received from Razorpay',
            details: order 
          },
          { status: 500 }
        );
      }
      
      return NextResponse.json({
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        description: 'Internship Application Fee'
      }, { status: 200 });
      
    } catch (error: any) {
      console.error('❌ Razorpay API Error:', {
        message: error.message,
        error: error.error || error,
        statusCode: error.statusCode,
        code: error.code
      });
      
      // Extract meaningful error message
      let errorMessage = 'Failed to create payment order';
      let statusCode = 500;
      
      if (error.error) {
        // Razorpay specific error
        if (error.error.description) {
          errorMessage = error.error.description;
        } else if (typeof error.error === 'string') {
          errorMessage = error.error;
        }
        
        if (error.statusCode) {
          statusCode = error.statusCode;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return NextResponse.json(
        { 
          success: false, 
          error: errorMessage,
          details: error.error || error 
        },
        { status: statusCode }
      );
    }
  } catch (error: any) {
    console.error('❌ Unexpected error in POST /api/payment/order:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        message: error.message || 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    console.log('Verifying payment:', { 
      order_id: razorpay_order_id, 
      payment_id: razorpay_payment_id,
      signature: razorpay_signature ? 'Signature present' : 'Signature missing'
    });

    // Validate required parameters
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      console.error('Missing payment verification parameters');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required parameters for payment verification' 
        },
        { status: 400 }
      );
    }

    // Verify the payment signature with Razorpay
    const isValidPayment = verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    console.log('Payment verification result:', isValidPayment);

    if (isValidPayment) {
      // Extract applicationId from the order notes to update the payment status
      try {
        // Fetch the payment details to get the order notes
        const paymentDetails = await fetchPaymentDetails(razorpay_payment_id);
        
        // Extract applicationId from the payment notes
        const applicationId = paymentDetails?.notes?.applicationId;
        
        if (applicationId) {
          // Import the database directly to update the application status
          const { db } = await import('@/lib/database');
          
          // Update the application status to 'Paid' directly in the database
          const updatedApplication = await db.updateApplication(applicationId, {
            paymentStatus: 'Paid',
            paymentCompleted: true,
          });
          
          if (!updatedApplication) {
            console.error('Failed to update application payment status in database');
          } else {
            console.log('Successfully updated application payment status to Paid for ID:', applicationId);
            
            // Send payment confirmation email
            try {
              // Get the application details to include in the email
              const applicationDetails = await db.getApplicationById(applicationId);
              if (applicationDetails) {
                const { sendPaymentConfirmation } = await import('@/lib/utils');
                await sendPaymentConfirmation(
                  applicationDetails.email,
                  applicationDetails.name,
                  applicationDetails.internshipType,
                  razorpay_order_id,
                  applicationDetails.whatsappNumber || applicationDetails.phone
                );
                console.log('Payment confirmation email sent to:', applicationDetails.email);
              }
            } catch (emailError) {
              console.error('Error sending payment confirmation email:', emailError);
              // Don't fail the payment verification if email fails
            }
          }
        }
      } catch (updateError) {
        console.error('Error updating application status after payment verification:', updateError);
        // Don't fail the payment verification if status update fails
      }
      
      return NextResponse.json({
        success: true,
        message: 'Payment verified successfully',
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        timestamp: new Date().toISOString()
      }, { status: 200 });
    } else {
      // Extract applicationId from the order notes to update the payment status to Failed
      try {
        // Fetch the payment details to get the order notes
        const paymentDetails = await fetchPaymentDetails(razorpay_payment_id);
        
        // Extract applicationId from the payment notes
        const applicationId = paymentDetails?.notes?.applicationId;
        
        if (applicationId) {
          // Import the database directly to update the application status
          const { db } = await import('@/lib/database');
          
          // Update the application status to 'Failed' directly in the database
          const updatedApplication = await db.updateApplication(applicationId, {
            paymentStatus: 'Failed',
            paymentCompleted: false,
          });
          
          if (!updatedApplication) {
            console.error('Failed to update application payment status to Failed in database');
          } else {
            console.log('Successfully updated application payment status to Failed for ID:', applicationId);
            
            // Send payment failure notification email
            try {
              // Get the application details to include in the email
              const applicationDetails = await db.getApplicationById(applicationId);
              if (applicationDetails) {
                const { sendPaymentFailureNotification } = await import('@/lib/utils');
                await sendPaymentFailureNotification(
                  applicationDetails.email,
                  applicationDetails.name,
                  applicationDetails.internshipType,
                  applicationDetails.whatsappNumber || applicationDetails.phone
                );
                console.log('Payment failure notification email sent to:', applicationDetails.email);
              }
            } catch (emailError) {
              console.error('Error sending payment failure notification email:', emailError);
              // Don't fail the payment verification if email fails
            }
          }
        }
      } catch (updateError) {
        console.error('Error updating application status to Failed after payment verification failure:', updateError);
        // Don't fail the payment verification if status update fails
      }
      
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid payment signature',
          details: 'Signature verification failed'
        },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('❌ Error verifying payment:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Payment verification failed',
        message: error.message || 'Unknown error'
      },
      { status: 500 }
    );
  }
}