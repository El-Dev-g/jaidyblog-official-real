import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

// POST /api/referrals - Track a referral click
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  
  const { ref: referral_code } = await request.json();
  const ip_address = request.ip || 'unknown';

  if (!referral_code) {
    return NextResponse.json({ error: 'Referral code is required' }, { status: 400 });
  }

  // Find the affiliate by referral code
  const { data: affiliate, error: affiliateError } = await supabase
    .from('affiliates')
    .select('id')
    .eq('referral_code', referral_code)
    .single();

  if (affiliateError || !affiliate) {
    return NextResponse.json({ error: 'Invalid referral code' }, { status: 404 });
  }

  // Record the referral click
  const { error: referralError } = await supabase
    .from('referrals')
    .insert({
      affiliate_id: affiliate.id,
      ip_address: ip_address,
    });
    
  if (referralError) {
    return NextResponse.json({ error: referralError.message }, { status: 500 });
  }

  const response = NextResponse.json({ message: 'Referral tracked successfully' });
  
  // Set a cookie to track the referral for future conversion
  response.cookies.set('referral_code', referral_code, {
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    httpOnly: true,
    sameSite: 'lax',
  });

  return response;
}
