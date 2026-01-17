import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/payouts/affiliate/[affiliateId] - Fetch all payouts for a specific affiliate
export async function GET(
  request: Request,
  { params }: { params: Promise<{ affiliateId: string }> }
) {
  const { affiliateId } = await params;
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
  }

  // Ensure the logged-in user can only see their own payouts
  const { data: affiliate, error: affiliateError } = await supabase
    .from('affiliates')
    .select('id')
    .eq('email', user.email)
    .eq('id', affiliateId)
    .single();

  if (affiliateError || !affiliate) {
     return NextResponse.json({ error: 'Unauthorized to view these payouts' }, { status: 403 });
  }

  const { data: payouts, error } = await supabase
    .from('payouts')
    .select('*')
    .eq('affiliate_id', affiliateId)
    .order('requested_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(payouts);
}
