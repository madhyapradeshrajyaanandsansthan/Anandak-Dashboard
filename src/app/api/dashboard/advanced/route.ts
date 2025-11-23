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

    let detailedQuery = supabase.from('assessment_submissions').select('*');
    let legacyQuery = supabase.from('assessment_submissions_legacy').select('*');

    if (startDate) {
      detailedQuery = detailedQuery.gte('created_at', startDate.toISOString());
      legacyQuery = legacyQuery.gte('created_at', startDate.toISOString());
    }

    const { data: detailedData } = await detailedQuery;
    const { data: legacyData } = await legacyQuery;

    const allData = [
      ...(detailedData || []),
      ...(legacyData || [])
    ];

    // Score Distribution (adjusted for max score of 18)
    const scoreRanges = {
      '0-3': 0,
      '4-6': 0,
      '7-9': 0,
      '10-12': 0,
      '13-15': 0,
      '16-18': 0
    };

    allData.forEach(item => {
      const score = item.total_score || 0;
      if (score <= 3) scoreRanges['0-3']++;
      else if (score <= 6) scoreRanges['4-6']++;
      else if (score <= 9) scoreRanges['7-9']++;
      else if (score <= 12) scoreRanges['10-12']++;
      else if (score <= 15) scoreRanges['13-15']++;
      else scoreRanges['16-18']++;
    });

    const scoreDistribution = Object.entries(scoreRanges).map(([range, count]) => ({
      range,
      count
    }));

    // State Comparison (Top 10)
    const stateScores: Record<string, { total: number; count: number }> = {};
    allData.forEach(item => {
      const state = item.state || 'Unknown';
      if (!stateScores[state]) {
        stateScores[state] = { total: 0, count: 0 };
      }
      stateScores[state].total += item.total_score || 0;
      stateScores[state].count++;
    });

    const stateComparison = Object.entries(stateScores)
      .map(([state, data]) => ({
        state,
        avgScore: Math.round((data.total / data.count) * 100) / 100,
        count: data.count
      }))
      .sort((a, b) => b.avgScore - a.avgScore)
      .slice(0, 10);

    // Gender Comparison
    const genderScores: Record<string, { total: number; count: number }> = {};
    allData.forEach(item => {
      const gender = item.gender || 'Unknown';
      if (!genderScores[gender]) {
        genderScores[gender] = { total: 0, count: 0 };
      }
      genderScores[gender].total += item.total_score || 0;
      genderScores[gender].count++;
    });

    const genderComparison = Object.entries(genderScores).map(([gender, data]) => ({
      gender,
      avgScore: Math.round((data.total / data.count) * 100) / 100,
      count: data.count
    }));

    // Age vs Score Correlation
    const ageScores: Record<number, { total: number; count: number }> = {};
    allData.forEach(item => {
      const age = item.age || 0;
      if (!ageScores[age]) {
        ageScores[age] = { total: 0, count: 0 };
      }
      ageScores[age].total += item.total_score || 0;
      ageScores[age].count++;
    });

    const ageScoreCorrelation = Object.entries(ageScores)
      .map(([age, data]) => ({
        age: parseInt(age),
        avgScore: Math.round((data.total / data.count) * 100) / 100,
        count: data.count
      }))
      .sort((a, b) => a.age - b.age);

    // Monthly Trends
    const monthlyData: Record<string, { submissions: number; totalScore: number }> = {};
    allData.forEach(item => {
      const date = new Date(item.created_at);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { submissions: 0, totalScore: 0 };
      }
      monthlyData[monthKey].submissions++;
      monthlyData[monthKey].totalScore += item.total_score || 0;
    });

    const monthlyTrends = Object.entries(monthlyData)
      .map(([month, data]) => ({
        month,
        submissions: data.submissions,
        avgScore: Math.round((data.totalScore / data.submissions) * 100) / 100
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12); // Last 12 months

    // Trait Correlations (only from detailed data)
    const traitCorrelations = (detailedData || [])
      .filter(item => item.gratitude_score && item.empathy_score)
      .map(item => ({
        gratitude: item.gratitude_score,
        resilience: item.resilience_score,
        empathy: item.empathy_score,
        sociability: item.sociability_score
      }));

    return NextResponse.json({
      scoreDistribution,
      stateComparison,
      genderComparison,
      ageScoreCorrelation,
      monthlyTrends,
      traitCorrelations
    });

  } catch (error) {
    console.error('Advanced analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch advanced analytics' },
      { status: 500 }
    );
  }
}
