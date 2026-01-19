// src/lib/payment/razorpay.ts
import Razorpay from 'razorpay';
import crypto from 'crypto';

// 🔥 NEW: Import email utility (Add this at top)
import { sendPaymentConfirmationEmail } from '@/lib/email';

// Import environment variables directly for debugging
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

console.log('🔑 Razorpay Configuration Check:');
console.log('Key ID present:', !!RAZORPAY_KEY_ID);
console.log('Key ID starts with:', RAZORPAY_KEY_ID ? RAZORPAY_KEY_ID.substring(0, 10) + '...' : 'Missing');
console.log('Key Secret present:', !!RAZORPAY_KEY_SECRET);
console.log('Environment:', process.env.NODE_ENV);

// Validate environment variables
if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
  console.error('❌ CRITICAL: Razorpay environment variables are missing!');
  console.error('Please check your .env.local file and ensure:');
  console.error('1. RAZORPAY_KEY_ID is set');
  console.error('2. RAZORPAY_KEY_SECRET is set');
  console.error('3. You have restarted the server after updating env variables');
}

// Initialize Razorpay instance
let razorpay: any;

if (RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET) {
  try {
    const RazorpayLib = require('razorpay');
    razorpay = new RazorpayLib({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET,
    });
  } catch (error) {
    console.error('❌ Error initializing Razorpay:', error);
    // Create a mock razorpay instance for fallback
    razorpay = {
      orders: {
        create: () => {
          throw new Error('Mock Razorpay instance - would create order in real implementation');
        }
      },
      payments: {
        fetch: () => {
          throw new Error('Mock Razorpay instance - would fetch payment in real implementation');
        }
      }
    };
  }
} else {
  console.warn('⚠️ Razorpay credentials not found. Test mode fallback will be used.');
  // Create a mock razorpay instance for test mode
  razorpay = {
    orders: {
      create: () => {
        throw new Error('Mock Razorpay instance - would create order in real implementation');
      }
    },
    payments: {
      fetch: () => {
        throw new Error('Mock Razorpay instance - would fetch payment in real implementation');
      }
    }
  };
}

// Check if we're using test credentials
const isTestMode = !RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET || RAZORPAY_KEY_ID.includes('test') || RAZORPAY_KEY_ID.includes('rzp_test');
console.log('Test Mode:', isTestMode);

export interface OrderCreationData {
  amount: number; // Amount in paise (₹100 = 10000 paise)
  currency: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export interface PaymentVerificationData {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface OrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  offer_id: string | null;
  status: string;
  attempts: number;
  notes: Record<string, string>;
  created_at: number;
}

// 🔥 NEW: Extended interface for payment verification with user data
export interface ExtendedPaymentVerificationData extends PaymentVerificationData {
  userEmail: string;
  userName?: string;
  userPhone?: string;
}

/**
 * Creates a payment order with Razorpay
 * @param data - Order creation data
 * @returns Promise<OrderResponse>
 */
export async function createRazorpayOrder(data: OrderCreationData): Promise<OrderResponse> {
  console.log('🔄 Creating Razorpay order:', {
    amount: data.amount,
    currency: data.currency,
    receipt: data.receipt,
    receiptLength: data.receipt?.length || 0,
    notes: data.notes
  });
  
  // Validate receipt length before API call
  if (data.receipt && data.receipt.length > 40) {
    console.error('❌ Receipt too long:', data.receipt.length, 'characters');
    throw {
      error: { description: 'Receipt length exceeds 40 characters' },
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'Receipt must be no more than 40 characters'
    };
  }
  
  try {
    const options = {
      amount: data.amount,
      currency: data.currency || 'INR',
      receipt: data.receipt || `rcpt_${Date.now()}`, // Default to short format
      notes: data.notes || {},
      payment_capture: 1 // Auto-capture payment
    };

    console.log('📤 Sending request to Razorpay API with receipt:', options.receipt);
    
    // Create order with actual API call
    const order = await razorpay.orders.create(options);
    
    console.log('✅ Razorpay order created:', {
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      status: order.status,
      receipt: order.receipt,
      receiptLength: order.receipt?.length || 0
    });
    
    // Convert the Razorpay order to our expected format
    return {
      id: order.id,
      entity: order.entity,
      amount: typeof order.amount === 'string' ? parseInt(order.amount) : (order.amount || 0),
      amount_paid: typeof order.amount_paid === 'string' ? parseInt(order.amount_paid) : (order.amount_paid || 0),
      amount_due: typeof order.amount_due === 'string' ? parseInt(order.amount_due) : (order.amount_due || 0),
      currency: order.currency || 'INR',
      receipt: order.receipt || '',
      offer_id: order.offer_id || null,
      status: order.status || 'created',
      attempts: order.attempts || 0,
      notes: order.notes ? Object.fromEntries(Object.entries(order.notes).map(([k, v]) => [k, String(v)])) : {},
      created_at: order.created_at || Math.floor(Date.now() / 1000)
    };
    
  } catch (error: any) {
    console.error('❌ Razorpay order creation failed:', {
      error: error.error || error,
      statusCode: error.statusCode,
      code: error.code,
      message: error.message
    });
    
    // Only create mock order for authentication errors (401, 403), not for 400 errors
    // 400 errors are usually validation issues that should be fixed, not masked with mock orders
    if (isTestMode && (error.statusCode === 401 || error.statusCode === 403)) {
      console.warn('⚠️  Test mode: Creating mock order due to auth error');
      const mockOrderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      
      return {
        id: mockOrderId,
        entity: 'order',
        amount: data.amount,
        amount_paid: 0,
        amount_due: data.amount,
        currency: data.currency || 'INR',
        receipt: data.receipt || `rcpt_${Date.now()}_mock`, // Use short format
        offer_id: null,
        status: 'created',
        attempts: 0,
        notes: data.notes || {},
        created_at: Math.floor(Date.now() / 1000)
      };
    }
        
    // Re-throw the error with more context
    throw {
      error: error.error || error,
      statusCode: error.statusCode || 500,
      code: error.code || 'RAZORPAY_ERROR',
      message: error.message || 'Failed to create Razorpay order'
    };
  }
}

/**
 * Verifies the payment signature from Razorpay
 * @param paymentData - Payment verification data
 * @returns boolean - Whether the payment is valid
 */
export function verifyPaymentSignature(paymentData: PaymentVerificationData): boolean {
  try {
    console.log('🔐 Verifying payment signature...');
    
    // In test mode, accept signatures for mock orders
    if (isTestMode && paymentData.razorpay_order_id.startsWith('order_mock_')) {
      console.log('🧪 Test mode: accepting payment signature for mock order');
      return true;
    }
    
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentData;
    
    if (!RAZORPAY_KEY_SECRET) {
      console.error('❌ Razorpay key secret is missing for signature verification');
      return false;
    }
    
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    const isValid = expectedSignature === razorpay_signature;
    console.log('Signature verification result:', isValid ? '✅ Valid' : '❌ Invalid');
    
    return isValid;
  } catch (error) {
    console.error('❌ Error verifying payment signature:', error);
    return false;
  }
}

/**
 * 🔥 NEW: Enhanced payment verification with email sending
 * Verifies payment AND sends confirmation email
 * @param paymentData - Extended payment verification data with user info
 * @returns Promise<{isValid: boolean; emailSent: boolean; message: string}>
 */
export async function verifyPaymentAndSendEmail(
  paymentData: ExtendedPaymentVerificationData
): Promise<{isValid: boolean; emailSent: boolean; message: string}> {
  try {
    console.log('📧 Starting payment verification with email sending...');
    
    // 1. First verify payment signature (using existing function)
    const isValid = verifyPaymentSignature(paymentData);
    
    if (!isValid) {
      return {
        isValid: false,
        emailSent: false,
        message: 'Payment signature verification failed'
      };
    }
    
    console.log('✅ Payment verified successfully for:', paymentData.userEmail);
    
    // 2. 🔥 Send confirmation email
    console.log('📨 Sending confirmation email to:', paymentData.userEmail);
    const emailSent = await sendPaymentConfirmationEmail(
      paymentData.userEmail,
      paymentData.userName
    );
    
    if (emailSent) {
      console.log('✅ Confirmation email sent successfully!');
      return {
        isValid: true,
        emailSent: true,
        message: 'Payment verified and confirmation email sent successfully'
      };
    } else {
      console.warn('⚠️ Payment verified but email sending failed');
      return {
        isValid: true,
        emailSent: false,
        message: 'Payment verified but failed to send confirmation email'
      };
    }
    
  } catch (error) {
    console.error('❌ Error in verifyPaymentAndSendEmail:', error);
    return {
      isValid: false,
      emailSent: false,
      message: `Error processing payment: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

/**
 * 🔥 NEW: Complete payment handler with email
 * This function can be called after payment success
 * @param paymentData - Payment verification data
 * @param userData - User information for email
 * @returns Promise<{success: boolean; emailSent: boolean; message: string}>
 */
export async function handleSuccessfulPayment(
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string,
  userEmail: string,
  userName?: string,
  userPhone?: string
): Promise<{success: boolean; emailSent: boolean; message: string}> {
  try {
    console.log('💰 Handling successful payment for user:', userEmail);
    
    // Create extended payment data
    const extendedPaymentData: ExtendedPaymentVerificationData = {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userEmail,
      userName,
      userPhone
    };
    
    // Verify payment and send email
    const result = await verifyPaymentAndSendEmail(extendedPaymentData);
    
    // 🔥 NEW: Additional logging for payment completion
    if (result.isValid) {
      console.log('🎉 PAYMENT COMPLETED SUCCESSFULLY');
      console.log('📝 Details:', {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        userEmail,
        userName,
        emailSent: result.emailSent,
        amount: '₹100',
        timestamp: new Date().toISOString()
      });
    }
    
    return {
      success: result.isValid,
      emailSent: result.emailSent,
      message: result.message
    };
    
  } catch (error) {
    console.error('❌ Error in handleSuccessfulPayment:', error);
    return {
      success: false,
      emailSent: false,
      message: `Payment handling failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

/**
 * Fetches payment details from Razorpay
 * @param paymentId - The Razorpay payment ID
 * @returns Promise<any>
 */
export async function fetchPaymentDetails(paymentId: string) {
  try {
    console.log('📋 Fetching payment details for:', paymentId);
    const payment = await razorpay.payments.fetch(paymentId);
    console.log('✅ Payment details fetched:', payment.id);
    return payment;
  } catch (error: any) {
    console.error('❌ Error fetching payment details:', error);
    throw new Error(`Failed to fetch payment details: ${error.message || 'Unknown error'}`);
  }
}

// 🔥 NEW: Export the new functions
export { sendPaymentConfirmationEmail };