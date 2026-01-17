import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/affiliates/me - Fetch affiliate data for the logged-in user
export async function GET() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
  }

  // Get affiliate record for the current user
  const { data: affiliate, error: affiliateError } = await supabase
    .from('affiliates')
    .select('*')
    .eq('email', user.email)
    .single();

  if (affiliateError || !affiliate) {
    return NextResponse.json({ error: 'Affiliate not found' }, { status: 404 });
  }

  // Get referral stats
  const { count: referrals, error: referralsError } = await supabase
    .from('referrals')
    .select('*', { count: 'exact', head: true })
    .eq('affiliate_id', affiliate.id);

  const { count: conversions, error: conversionsError } = await supabase
    .from('referrals')
    .select('*', { count: 'exact', head: true })
    .eq('affiliate_id', affiliate.id)
    .eq('converted', true);

  if (referralsError || conversionsError) {
     return NextResponse.json({ error: 'Could not fetch referral stats' }, { status: 500 });
  }
  
  // Simulate earnings (e.g., $5 per conversion)
  const earnings = (conversions || 0) * 5;

  return NextResponse.json({
    ...affiliate,
    referrals: referrals || 0,
    conversions: conversions || 0,
    earnings: earnings,
  });
}
