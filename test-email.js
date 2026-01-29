/**
 * Test script to verify email functionality
 * Run with: node test-email.js
 */

require('dotenv').config();

// Import the email functions
const { testEmailSetup, sendBulkPaymentConfirmations } = require('./src/lib/email');

async function runTests() {
  console.log('📧 Starting email functionality tests...\n');
  
  // Test 1: Basic email setup
  console.log('🔍 Test 1: Testing email configuration...');
  try {
    const setupOk = await testEmailSetup();
    if (setupOk) {
      console.log('✅ Email setup test: PASSED\n');
    } else {
      console.log('❌ Email setup test: FAILED - Check your environment variables\n');
      return;
    }
  } catch (error) {
    console.log(`❌ Email setup test: FAILED - ${error.message}\n`);
    return;
  }

  // Test 2: Send test email to yourself
  console.log('📧 Test 2: Sending test email...');
  try {
    const testStudents = [{
      id: 'test-1',
      email: process.env.FROM_EMAIL || process.env.SMTP_USER,
      name: 'Test User',
      internshipName: 'Web Development'
    }];
    
    console.log(`Sending test email to: ${testStudents[0].email}`);
    const results = await sendBulkPaymentConfirmations(testStudents);
    
    if (results && results.length > 0 && results[0].success) {
      console.log('✅ Test email: SENT SUCCESSFULLY\n');
    } else {
      console.log(`❌ Test email: FAILED - ${results[0]?.error || 'Unknown error'}\n`);
    }
  } catch (error) {
    console.log(`❌ Test email: FAILED - ${error.message}\n`);
  }

  // Test 3: Send bulk emails
  console.log('📦 Test 3: Testing bulk email functionality...');
  try {
    const bulkStudents = [
      {
        id: 'test-1',
        email: process.env.FROM_EMAIL || process.env.SMTP_USER,
        name: 'First Student',
        internshipName: 'Web Development'
      },
      {
        id: 'test-2',
        email: process.env.FROM_EMAIL || process.env.SMTP_USER,
        name: 'Second Student',
        internshipName: 'Mobile Development'
      }
    ];
    
    console.log(`Sending bulk emails to ${bulkStudents.length} recipients...`);
    const bulkResults = await sendBulkPaymentConfirmations(bulkStudents);
    
    const successful = bulkResults.filter(r => r.success).length;
    const failed = bulkResults.filter(r => !r.success).length;
    
    console.log(`✅ Bulk email test: COMPLETED - ${successful} sent, ${failed} failed\n`);
  } catch (error) {
    console.log(`❌ Bulk email test: FAILED - ${error.message}\n`);
  }

  console.log('🎉 All tests completed!');
  console.log('\n💡 Remember to:');
  console.log('- Check your spam folder for test emails');
  console.log('- Verify your email credentials in .env.local');
  console.log('- Ensure your email provider allows programmatic sending');
}

// Run the tests
runTests().catch(console.error);