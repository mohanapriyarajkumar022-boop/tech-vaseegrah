// Environment configuration
// In a real application, you would use environment variables for sensitive data

export const config = {
  // Payment gateway configuration
  payment: {
    // Razorpay configuration
    razorpay: {
      key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
    },
    
    // Stripe configuration
    stripe: {
      secret_key: process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder',
      publishable_key: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder',
    },
    
    // Amount configuration (in paise for Razorpay, smallest currency unit)
    amount: 10000, // ₹100 in paise
    currency: 'INR',
    description: 'Internship Application Fee'
  },
  
  // Database configuration
  database: {
    url: process.env.DATABASE_URL || 'mongodb://localhost:27017/internship-app' // Example for MongoDB
  },
  
  // File upload configuration
  uploads: {
    maxFileSize: 5 * 1024 * 1024, // 5MB in bytes
    allowedFileTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    uploadDir: 'public/uploads/resumes'
  },
  
  // Application configuration
  app: {
    name: 'TechVaseegrah Internship Portal',
    baseUrl: process.env.BASE_URL || (typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.host}` : 'http://localhost:3000'),
    port: process.env.PORT || 3000
  }
};