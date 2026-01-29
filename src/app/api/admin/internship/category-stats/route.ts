import { NextRequest } from 'next/server';
import { db } from '@/lib/database';

// Enable CORS for this endpoint
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Cache-Control',
};

export async function OPTIONS(request: NextRequest) {
  return new Response(JSON.stringify({}), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });
}

export async function GET(request: NextRequest) {
  try {
    console.log('=== GET /api/admin/internship/category-stats called ===');
    
    const allApplications = await db.getAllApplications();
    
    console.log('Total applications fetched:', allApplications.length);
    
    // Group applications by category/internshipType
    const categoryCounts: Record<string, number> = {};
    
    allApplications.forEach(app => {
      const category = app.internshipType;
      if (category) {
        categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      }
    });
    
    // Calculate distribution percentages
    const totalApplications = allApplications.length;
    const categoryDistribution = Object.entries(categoryCounts).map(([category, count]) => ({
      category,
      count,
      percentage: totalApplications > 0 ? Math.round((count / totalApplications) * 100) : 0
    }));
    
    console.log('Category counts:', categoryCounts);
    console.log('Category distribution:', categoryDistribution);
    
    return new Response(
      JSON.stringify({
        total: totalApplications,
        categories: categoryDistribution,
        breakdown: categoryCounts
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        }
      }
    );
  } catch (error) {
    console.error('Error in GET /api/admin/internship/category-stats:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        }
      }
    );
  }
}