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

    const { data: detailedData } = await detailedQuery;

    // Fetch from legacy table
    let legacyQuery = supabase
      .from('assessment_submissions_legacy')
      .select('*');

    if (startDate) {
      legacyQuery = legacyQuery.gte('created_at', startDate.toISOString());
    }

    const { data: legacyData } = await legacyQuery;

    // Combine and format data for export
    const allData = [
      ...(detailedData || []).map(item => ({
        id: item.id,
        name: item.name,
        name_hindi: item.name_hi,
        age: item.age,
        gender: item.gender,
        country_code: item.country_code,
        mobile: item.mobile,
        email: item.email || '',
        state: item.state,
        district: item.district,
        total_score: item.total_score,
        gratitude_score: item.gratitude_score,
        resilience_score: item.resilience_score,
        empathy_score: item.empathy_score,
        sociability_score: item.sociability_score,
        social_cognition_score: item.social_cognition_score,
        courage_score: item.courage_score,
        final_assessment: item.final_assessment,
        created_at: item.created_at,
        source: 'detailed'
      })),
      ...(legacyData || []).map(item => {
        // Parse legacy assessment data to extract trait scores
        let traitScores = {
          gratitude_score: null as number | null,
          resilience_score: null as number | null,
          empathy_score: null as number | null,
          sociability_score: null as number | null,
          social_cognition_score: null as number | null,
          courage_score: null as number | null
        };

        if (item.assessment_data) {
          try {
            let assessmentData = typeof item.assessment_data === 'string' 
              ? JSON.parse(item.assessment_data) 
              : item.assessment_data;
            
            // Trait mapping based on IDs: 1=Gratitude, 2=Resilience, 3=Empathy, 4=Sociability, 5=Social Cognition, 6=Courage
            const traitMapping: Record<number, keyof typeof traitScores> = {
              1: 'gratitude_score',
              2: 'resilience_score',
              3: 'empathy_score',
              4: 'sociability_score',
              5: 'social_cognition_score',
              6: 'courage_score'
            };

            // Handle both formats: array directly or object with traits property
            let traitsArray: any[] = [];
            if (Array.isArray(assessmentData)) {
              traitsArray = assessmentData;
            } else if (assessmentData.traits && Array.isArray(assessmentData.traits)) {
              traitsArray = assessmentData.traits;
            }

            if (traitsArray.length > 0) {
              traitsArray.forEach((trait: any) => {
                // Try multiple property names for trait ID
                const traitId = trait.id || trait.traitId || trait.trait_id;
                const score = trait.score;
                
                if (traitId && score !== undefined && traitMapping[traitId]) {
                  const numScore = typeof score === 'number' ? score : parseFloat(score);
                  if (!isNaN(numScore)) {
                    traitScores[traitMapping[traitId]] = numScore;
                  }
                }
              });
              console.log(`Parsed legacy data for ID ${item.id}:`, traitScores);
            } else {
              console.warn(`No traits found in assessment_data for ID ${item.id}:`, assessmentData);
            }
          } catch (e) {
            console.error(`Error parsing assessment_data for ID ${item.id}:`, e);
          }
        }

        return {
          id: item.id,
          name: item.name,
          name_hindi: item.name_hi,
          age: item.age,
          gender: item.gender,
          country_code: item.country_code || '',
          mobile: item.mobile || '',
          email: item.email || '',
          state: item.state,
          district: item.district,
          total_score: item.total_score,
          ...traitScores,
          final_assessment: item.final_assessment_text,
          created_at: item.created_at,
          source: 'legacy'
        };
      })
    ];

    // Sort by date
    allData.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({ data: allData });

  } catch (error) {
    console.error('Export data error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch export data' },
      { status: 500 }
    );
  }
}
