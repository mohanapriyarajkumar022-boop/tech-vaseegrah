'use client';

import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

export default function EmailTest() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const testEmail = async () => {
    if (!email) {
      toast.error('Please enter an email address');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);
    
    try {
      console.log('🧪 Testing email to:', email);
      
      const response = await fetch('/api/payment/notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          name: name || 'Test User'
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(
          <div>
            <p className="font-semibold">✅ Test email sent successfully!</p>
            <p className="text-sm">Check inbox of {email}</p>
          </div>,
          { duration: 5000 }
        );
        console.log('✅ Test email sent:', data);
        
        // Reset form on success
        setEmail('');
        setName('');
      } else {
        toast.error(
          <div>
            <p className="font-semibold">❌ Failed to send test email</p>
            <p className="text-sm">{data.error || 'Unknown error'}</p>
          </div>,
          { duration: 5000 }
        );
        console.error('Test email failed:', data);
      }
    } catch (error) {
      console.error('Network error:', error);
      toast.error(
        <div>
          <p className="font-semibold">❌ Network Error</p>
          <p className="text-sm">Please check your connection</p>
        </div>
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-green-100 rounded-lg mr-3">
          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-800">
          Email Testing
        </h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Test Email Address *
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your-email@example.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter the email where you want to receive the test
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name (Optional)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter name for personalization"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
          />
        </div>
        
        <button
          onClick={testEmail}
          disabled={loading || !email}
          className={`w-full px-4 py-3 rounded-md font-medium text-sm transition-all ${
            loading || !email
              ? 'bg-gray-400 cursor-not-allowed opacity-75'
              : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-sm hover:shadow'
          } text-white flex items-center justify-center`}
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Sending Test Email...
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Send Test Email
            </>
          )}
        </button>
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 rounded-md border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">
          💡 How to Test:
        </h4>
        <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
          <li>Enter your email address above</li>
          <li>Click "Send Test Email"</li>
          <li>Check your inbox (and spam folder)</li>
          <li>Verify the email looks correct</li>
          <li>Check browser console for sending logs</li>
        </ol>
      </div>
      
      <div className="mt-4 p-3 bg-gray-50 rounded-md">
        <p className="text-xs text-gray-600">
          <strong>Note:</strong> This sends a real payment confirmation email. 
          Make sure email configuration is correct in <code className="bg-gray-200 px-1 rounded">.env.local</code>
        </p>
      </div>
    </div>
  );
}