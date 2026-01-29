import { NextRequest, NextResponse } from 'next/server';
import { sendBulkPaymentConfirmations, testEmailSetup } from '@/lib/email';

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Running email test...');
    
    // Test basic email setup
    const setupOk = await testEmailSetup();
    
    if (!setupOk) {
      return NextResponse.json({
        success: false,
        message: 'Email setup failed - check your environment variables'
      });
    }
    
    return NextResponse.json({
      success: true,
      message: 'Email setup is working correctly!'
    });
  } catch (error) {
    console.error('Error in email test:', error);
    return NextResponse.json({
      success: false,
      message: 'Test failed',
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { students } = await request.json();
    
    if (!students || !Array.isArray(students) || students.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Students array is required'
      }, { status: 400 });
    }
    
    console.log(`📧 Testing bulk email with ${students.length} students`);
    
    // Send bulk emails to test
    const results = await sendBulkPaymentConfirmations(students);
    
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    
    return NextResponse.json({
      success: true,
      message: `Test completed: ${successful} sent, ${failed} failed`,
      results
    });
  } catch (error) {
    console.error('Error in bulk email test:', error);
    return NextResponse.json({
      success: false,
      message: 'Bulk email test failed',
      error: error instanceof Error ? error.message : String(error)
    });
  }
}