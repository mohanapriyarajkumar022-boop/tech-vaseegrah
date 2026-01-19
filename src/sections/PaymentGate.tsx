// src/section/paymentGate.tsx
import Image from "next/image"
import { motion, type Variants, useScroll, useTransform, useInView } from "framer-motion"
import { useRef, useEffect, useState } from "react"
import Tag from "@/components/Tag"
import Link from "next/link"
import Script from 'next/script'
import SuccessPopup from '@/components/SuccessPopup'

// Framer motion variants
const heroVariant: Variants = {
  start: {},
  end: {
    transition: {
      staggerChildren: 0.3,
    },
  },
}

const heroChildVariant: Variants = {
  start: { y: 20, opacity: 0 },
  end: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.4, ease: "easeOut" },
  },
}

// Button animation variant
const buttonVariant: Variants = {
  start: { scale: 0.95, opacity: 0 },
  end: {
    scale: 1,
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: "easeOut",
      delay: 0.6,
    },
  },
  hover: {
    scale: 1.05,
    transition: { duration: 0.2 },
  },
  tap: {
    scale: 0.98,
    transition: { duration: 0.1 },
  },
}

export const PaymentGate = () => {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" })

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })

  const translateY = useTransform(scrollYProgress, [0, 1], [100, -100])

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  
  // Initialize Razorpay script status
  useEffect(() => {
    if ((window as any).Razorpay) {
      setScriptLoaded(true);
    }
  }, []);

  const handleRazorpayPayment = async () => {
    try {
      setIsLoading(true);
      
      // Check if Razorpay script is loaded
      if (!scriptLoaded && !(window as any).Razorpay) {
        console.error('Razorpay script not loaded');
        alert('Payment system is still loading. Please wait a moment and try again.');
        setIsLoading(false);
        return;
      }
      
      // Get email, type, and applicationId from URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      const email = urlParams.get('email') || '';
      const type = urlParams.get('type') || '';
      const applicationId = urlParams.get('applicationId') || '';
      
      // Validate required parameters before making API call
      if (!email || !type) {
        alert('Required parameters (email and type) are missing. Please return to the application form and try again.');
        setIsLoading(false);
        // Redirect back to application form
        const savedApplicationUrl = sessionStorage.getItem('internshipApplicationUrl');
        if (savedApplicationUrl) {
          window.location.href = savedApplicationUrl;
        } else if (type) {
          window.location.href = `/internship/apply/${encodeURIComponent(type)}`;
        } else {
          window.history.back();
        }
        return;
      }
      
      // Create order from backend
      const orderResponse = await fetch('/api/payment/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          type,
          applicationId,
        }),
      });
      
      // Check if the response is OK before parsing JSON
      if (!orderResponse.ok) {
        // Handle error response
        let errorData;
        try {
          errorData = await orderResponse.json();
        } catch (parseError) {
          // If response is not JSON (e.g., HTML error page), create a generic error
          errorData = { error: `HTTP Error: ${orderResponse.status} ${orderResponse.statusText}` };
        }
        
        alert(`Failed to create payment order: ${errorData.error || 'Unknown error'}`);
        console.error('Order creation failed:', errorData);
        setIsLoading(false);
        return;
      }
      
      const orderData = await orderResponse.json();
      
      console.log('Order creation response:', orderData);
      
      if (!orderData.success) {
        alert(`Failed to create payment order: ${orderData.error || 'Unknown error'}`);
        console.error('Order creation failed:', orderData);
        setIsLoading(false);
        return;
      }
      
      // Validate required fields
      if (!orderData.orderId || !orderData.amount || !orderData.currency) {
        alert('Invalid order data received from server');
        console.error('Missing required order data:', orderData);
        setIsLoading(false);
        return;
      }
      
      // IMPORTANT: Check if Razorpay constructor exists
      if (typeof (window as any).Razorpay !== 'function') {
        console.error('Razorpay is not available as a constructor');
        alert('Payment system error. Please refresh the page and try again.');
        setIsLoading(false);
        return;
      }
      
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Public key from environment variable
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'TechVaseegrah',
        description: 'Internship Application Fee',
        // image: undefined, // Removing image field to avoid checkout preferences issues
        // Instead, remove the image field entirely to avoid any preference conflicts
        order_id: orderData.orderId,
        // Properly structured prefill and notes to avoid 400 errors
        prefill: {
          email: email,
          contact: urlParams.get('phone') || '',
        },
        notes: {
          email: email,
          type: type,
          applicationId: applicationId,
        },
        // Configure theme and modal properly
        theme: {
          color: '#2e4369',
        },
        modal: {
          ondismiss: function() {
            setIsLoading(false);
          },
          backdropclose: false,
          escape: true,
          handleback: true,
        },
        // Ensure all payment methods are enabled
        method: {
          netbanking: true,
          card: true,
          upi: true,
          wallet: true,
        },
        // Enable retry for failed payments
        retry: {
          enabled: true,
          max_count: 4,
        },
        // Enable customer data saving
        save_shipping_address: false,
        read_only: {
          email: true,
          contact: true,
        },
        handler: async function (response: any) {
          console.log('Payment response:', response);
          
          // Verify payment with backend
          const verifyResponse = await fetch('/api/payment/order', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          
          // Check if the verify response is OK before parsing JSON
          if (!verifyResponse.ok) {
            let verifyErrorData;
            try {
              verifyErrorData = await verifyResponse.json();
            } catch (parseError) {
              // If response is not JSON (e.g., HTML error page), create a generic error
              verifyErrorData = { error: `HTTP Error: ${verifyResponse.status} ${verifyResponse.statusText}` };
            }
            
            alert(`Payment verification failed: ${verifyErrorData.error || 'Unknown error'}`);
            return;
          }
          
          const verifyData = await verifyResponse.json();
          
          if (verifyData.success) {
            // Payment successful - show success popup
            setShowSuccessPopup(true);
            
            // Update the application status to 'Paid'
            if (applicationId) {
              try {
                const updateResponse = await fetch(`/api/internship/apply/${applicationId}`, {
                  method: 'PATCH',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    paymentStatus: 'Paid',
                  }),
                });
                
                const updateResult = await updateResponse.json();
                console.log('Update response status:', updateResponse.status, 'result:', updateResult);
                
                if (!updateResult.success) {
                  console.error('Failed to update application payment status:', updateResult.error);
                }
              } catch (error) {
                console.error('Error updating application payment status:', error);
              }
            }
            
            // Check if there's a saved application page URL in session storage
            const savedApplicationUrl = sessionStorage.getItem('internshipApplicationUrl');
            if (savedApplicationUrl) {
              window.location.href = savedApplicationUrl + '?payment=completed';
            } else {
              // Fallback to history back
              window.history.back();
            }
          } else {
            alert(`Payment verification failed: ${verifyData.error || 'Unknown error'}`);
          }
        },
      };
      
      try {
        // Create and open Razorpay instance
        const rzp = new (window as any).Razorpay(options);
        
        // Set up event handlers BEFORE opening
        rzp.on('payment.failed', function(response: any) {
          console.error('Payment failed:', response.error);
          alert(`Payment failed: ${response.error.description || 'Unknown error'}`);
          
          // Update the application status to 'Failed'
          if (applicationId) {
            fetch(`/api/internship/apply/${applicationId}`, {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                paymentStatus: 'Failed',
                paymentCompleted: false,
              }),
            })
            .then(response => response.json())
            .then(result => {
              console.log('Payment failure status update response:', result);
            })
            .catch(error => {
              console.error('Error updating payment status to Failed:', error);
            });
          }
          
          setIsLoading(false);
        });
        
        // Open the Razorpay modal
        rzp.open();
      } catch (error) {
        console.error('Error creating Razorpay instance:', error);
        alert('Error initializing payment gateway. Please try again.');
        setIsLoading(false);
      }
      
    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Error initiating payment. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <>
    <section
      ref={sectionRef}
      className="bg-gradient-to-b from-white to-[#D2DCFF] py-10 sm:py-14 md:py-20 overflow-hidden"
    >
      <motion.div
        variants={heroVariant}
        initial="start"
        animate={isInView ? "end" : "start"}
        className="container max-w-4xl mx-auto px-4 sm:px-6"
      >
        <div className="section-heading relative">
          <motion.div variants={heroChildVariant} className="flex justify-center mb-4">
            <Tag>Secure Payment</Tag>
          </motion.div>

          <motion.h2
            variants={heroChildVariant}
            className="section-title text-center text-2xl sm:text-3xl md:text-4xl font-bold mb-6"
          >
            Complete Your Payment
          </motion.h2>

          <motion.div variants={heroChildVariant} className="bg-white p-8 rounded-xl shadow-md max-w-md mx-auto mb-8 text-center">
            <div className="mb-4">
              <div className="text-4xl font-bold text-[#2e4369] mb-2">₹1</div>
              <p className="text-gray-600">Internship Application Fee</p>
            </div>
            
            <p className="text-gray-700 mb-6">Securely pay using Razorpay (₹1 only for testing)</p>
            
            {/* Add script load status indicator for debugging */}
            <div className="text-xs text-gray-500 mt-2">
              Payment Status: {scriptLoaded ? 'Ready' : 'Loading...'}
            </div>
          </motion.div>

        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          <motion.div
            variants={buttonVariant}
            initial="start"
            animate={isInView ? "end" : "start"}
            whileHover="hover"
            whileTap="tap"
          >
            <button
              onClick={handleRazorpayPayment}
              disabled={isLoading || !scriptLoaded}
              className={`bg-[#2e4369] text-white px-5 py-3 rounded-lg font-medium tracking-tight transition-colors duration-200 hover:bg-[#1d2b45] flex items-center justify-center w-full sm:w-auto min-w-[180px] ${isLoading || !scriptLoaded ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 16L16 12L12 8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {scriptLoaded ? 'Pay with Razorpay' : 'Loading Payment...'}
                </>
              )}
            </button>
          </motion.div>
        </div>

        <motion.div variants={heroChildVariant} className="text-center text-sm text-gray-500">
          For payment assistance, please contact our support team
        </motion.div>
        
        <motion.div variants={heroChildVariant} className="text-center mt-6">
          <p className="text-gray-700 mb-3">After completing your payment:</p>
          <button
            onClick={() => {
              // Redirect to the internship page which contains the application forms
              window.location.href = '/internship';
            }}
            className="inline-block bg-[#2e4369] text-white px-5 py-3 rounded-lg font-medium tracking-tight transition-colors duration-200 hover:bg-[#1d2b45]"
          >
            Return to Application
          </button>
        </motion.div>
        <motion.div variants={heroChildVariant} className="flex justify-center mt-4">
          <Link
            href="https://wa.me/9717219353"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-green-700 hover:text-green-700 font-medium transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="bi bi-whatsapp h-4 w-4 sm:h-5 sm:w-5 text-green-700">
              <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
            </svg>
            <span className="ml-2">WhatsApp Support</span>
          </Link>
        </motion.div>

      </motion.div>
    </section>
    <Script
      src="https://checkout.razorpay.com/v1/checkout.js"
      strategy="afterInteractive"
      onLoad={() => {
        console.log('Razorpay script loaded successfully');
        setScriptLoaded(true);
      }}
      onError={() => {
        console.error('Razorpay script failed to load');
        alert('Payment system failed to load. Please refresh the page.');
      }}
    />
    <SuccessPopup
      message="Payment Successful!"
      isVisible={showSuccessPopup}
      onClose={() => setShowSuccessPopup(false)}
    />
    </>
  )
}