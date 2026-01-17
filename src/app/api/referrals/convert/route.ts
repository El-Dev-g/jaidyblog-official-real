import { createClient } from '@/utils/supabase/server';
import { NextResponse, type NextRequest } from 'next/server';

// POST /api/referrals/convert - Mark a referral as converted
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { userId } = await request.json();

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  const referralCode = request.cookies.get('referral_code')?.value;

  if (!referralCode) {
    // No referral cookie found, so nothing to convert.
    // This is not an error, just a non-referred conversion.
    return NextResponse.json({ message: 'No referral to convert' });
  }

  // Find the affiliate by referral code
  const { data: affiliate, error: affiliateError } = await supabase
    .from('affiliates')
    .select('id')
    .eq('referral_code', referralCode)
    .single();

  if (affiliateError || !affiliate) {
    return NextResponse.json({ error: 'Invalid referral code' }, { status: 404 });
  }

  // Find the most recent referral for this user's IP that hasn't been converted
  const ip_address = request.ip || 'unknown';
  const { data: referral, error: referralError } = await supabase
    .from('referrals')
    .select('id')
    .eq('affiliate_id', affiliate.id)
    .eq('ip_address', ip_address)
    .eq('converted', false)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (referralError || !referral) {
    // This can happen if the cookie is present but no matching click was logged
    return NextResponse.json({ error: 'No matching referral click found' }, { status: 404 });
  }

  // Mark the referral as converted
  const { error: updateError } = await supabase
    .from('referrals')
    .update({ 
        converted: true, 
        converted_at: new Date().toISOString(),
        user_id: userId,
     })
    .eq('id', referral.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  // Expire the cookie so it's not used again
  const response = NextResponse.json({ message: 'Conversion successful' });
  response.cookies.set('referral_code', '', { expires: new Date(0) });

  return response;
}
