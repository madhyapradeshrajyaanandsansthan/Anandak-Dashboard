import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY');
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const dateFilter = searchParams.get('dateFilter') || 'all';

    // Calculate date range
    const now = new Date();
    let startDate: Date | null = null;

    switch (dateFilter) {
      case '1day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7days':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '15days':
        startDate = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);
        break;
      case '30days':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '3months':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '6months':
        startDate = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
        break;
      case 'all':
      default:
        startDate = null;
        break;
    }

    // Fetch from detailed table (new format)
    let detailedQuery = supabase
      .from('assessment_submissions')
      .select('*');

    if (startDate) {
      detailedQuery = detailedQuery.gte('created_at', startDate.toISOString());
    }

    const { data: detailedData, error: detailedError } = await detailedQuery;

    // Fetch from legacy table
    let legacyQuery = supabase
      .from('assessment_submissions_legacy')
      .select('*');

    if (startDate) {
      legacyQuery = legacyQuery.gte('created_at', startDate.toISOString());
    }

    const { data: legacyData, error: legacyError } = await legacyQuery;

    const allData = [
      ...(detailedData || []),
      ...(legacyData || [])
    ];

    if (allData.length === 0) {
      return NextResponse.json({
        totalSubmissions: 0,
        averageScore: 0,
        genderBreakdown: {},
        stateBreakdown: {},
        ageDistribution: {},
        traitAverages: {
          gratitude: 0,
          resilience: 0,
          empathy: 0,
          sociability: 0,
          socialCognition: 0,
          courage: 0
        },
        timelineData: [],
        topStates: [],
        recentSubmissions: []
      });
    }

    // Calculate statistics
    const totalSubmissions = allData.length;
    const totalScore = allData.reduce((sum, item) => sum + (item.total_score || 0), 0);
    const averageScore = totalScore / totalSubmissions;

    // Gender breakdown
    const genderBreakdown: Record<string, number> = {};
    allData.forEach(item => {
      const gender = item.gender || 'Unknown';
      genderBreakdown[gender] = (genderBreakdown[gender] || 0) + 1;
    });

    // State breakdown
    const stateBreakdown: Record<string, number> = {};
    allData.forEach(item => {
      const state = item.state || 'Unknown';
      stateBreakdown[state] = (stateBreakdown[state] || 0) + 1;
    });

    // Country breakdown (extracted from country_code or defaulting to India)
    const countryBreakdown: Record<string, number> = {};
    allData.forEach(item => {
      // Most submissions are from India, but we can track by country_code
      const countryCode = item.country_code || '+91';
      let country = 'India';
      if (countryCode !== '+91') {
        // You can add more country mappings here
        country = countryCode;
      }
      countryBreakdown[country] = (countryBreakdown[country] || 0) + 1;
    });

    // District breakdown with state information
    const districtBreakdown: Record<string, number> = {};
    const districtStateMap: Record<string, string> = {};
    allData.forEach(item => {
      const district = item.district || 'Unknown';
      const state = item.state || 'Unknown';
      const key = `${district}|||${state}`; // Use separator to encode both district and state
      districtBreakdown[key] = (districtBreakdown[key] || 0) + 1;
      districtStateMap[district] = state;
    });

    // Age distribution
    const ageDistribution: Record<string, number> = {
      '0-18': 0,
      '19-25': 0,
      '26-35': 0,
      '36-50': 0,
      '51+': 0
    };

    allData.forEach(item => {
      const age = item.age || 0;
      if (age <= 18) ageDistribution['0-18']++;
      else if (age <= 25) ageDistribution['19-25']++;
      else if (age <= 35) ageDistribution['26-35']++;
      else if (age <= 50) ageDistribution['36-50']++;
      else ageDistribution['51+']++;
    });

    // Trait averages (only from detailed data)
    const detailedDataOnly = detailedData || [];
    const traitAverages = {
      gratitude: detailedDataOnly.length > 0 
        ? detailedDataOnly.reduce((sum, item) => sum + (item.gratitude_score || 0), 0) / detailedDataOnly.length 
        : 0,
      resilience: detailedDataOnly.length > 0 
        ? detailedDataOnly.reduce((sum, item) => sum + (item.resilience_score || 0), 0) / detailedDataOnly.length 
        : 0,
      empathy: detailedDataOnly.length > 0 
        ? detailedDataOnly.reduce((sum, item) => sum + (item.empathy_score || 0), 0) / detailedDataOnly.length 
        : 0,
      sociability: detailedDataOnly.length > 0 
        ? detailedDataOnly.reduce((sum, item) => sum + (item.sociability_score || 0), 0) / detailedDataOnly.length 
        : 0,
      socialCognition: detailedDataOnly.length > 0 
        ? detailedDataOnly.reduce((sum, item) => sum + (item.social_cognition_score || 0), 0) / detailedDataOnly.length 
        : 0,
      courage: detailedDataOnly.length > 0 
        ? detailedDataOnly.reduce((sum, item) => sum + (item.courage_score || 0), 0) / detailedDataOnly.length 
        : 0
    };

    // Timeline data (group by date)
    const timelineMap: Record<string, { date: string; count: number; avgScore: number; totalScore: number }> = {};
    allData.forEach(item => {
      const date = new Date(item.created_at).toISOString().split('T')[0];
      if (!timelineMap[date]) {
        timelineMap[date] = { date, count: 0, avgScore: 0, totalScore: 0 };
      }
      timelineMap[date].count++;
      timelineMap[date].totalScore += item.total_score || 0;
    });

    const timelineData = Object.values(timelineMap)
      .map(item => ({
        ...item,
        avgScore: item.totalScore / item.count
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Top states
    const topStates = Object.entries(stateBreakdown)
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Recent submissions
    const recentSubmissions = allData
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 10)
      .map(item => ({
        id: item.id,
        name: item.name,
        age: item.age,
        gender: item.gender,
        state: item.state,
        district: item.district,
        total_score: item.total_score,
        created_at: item.created_at
      }));

    return NextResponse.json({
      totalSubmissions,
      averageScore: Math.round(averageScore * 100) / 100,
      genderBreakdown,
      stateBreakdown,
      countryBreakdown,
      districtBreakdown,
      districtStateMap,
      ageDistribution,
      traitAverages,
      timelineData,
      topStates,
      recentSubmissions
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
  }
}
