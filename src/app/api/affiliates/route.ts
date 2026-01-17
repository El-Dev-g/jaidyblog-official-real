import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/affiliates - Fetch all affiliates with their stats
export async function GET() {
  const supabase = await createClient();
  
  const { data: affiliates, error: affiliatesError } = await supabase
    .from('affiliates')
    .select('*');

  if (affiliatesError) {
    return NextResponse.json({ error: affiliatesError.message }, { status: 500 });
  }

  // In a real high-performance app, this should be done with a database function/view.
  // For this demo, we'll fetch stats for each affiliate.
  const affiliatesWithStats = await Promise.all(
    affiliates.map(async (affiliate) => {
        const { count: referrals } = await supabase
            .from('referrals')
            .select('*', { count: 'exact', head: true })
            .eq('affiliate_id', affiliate.id);

        const { count: conversions } = await supabase
            .from('referrals')
            .select('*', { count: 'exact', head: true })
            .eq('affiliate_id', affiliate.id)
            .eq('converted', true);

        const earnings = (conversions || 0) * 5; // $5 per conversion

        return {
            ...affiliate,
            referrals: referrals || 0,
            conversions: conversions || 0,
            earnings,
        };
    })
  );

  return NextResponse.json(affiliatesWithStats);
}
