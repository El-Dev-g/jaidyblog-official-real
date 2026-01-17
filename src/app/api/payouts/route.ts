import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/payouts - Fetch all payout requests
export async function GET() {
  const supabase = await createClient();
  
  const { data: payouts, error } = await supabase
    .from('payouts')
    .select('*, affiliate:affiliates(*)')
    .order('requested_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(payouts);
}

// POST /api/payouts - Create a new payout request
export async function POST(request: Request) {
  const supabase = await createClient();
  const { affiliateId, amount } = await request.json();

  if (!affiliateId || !amount) {
    return NextResponse.json({ error: 'Affiliate ID and amount are required' }, { status: 400 });
  }

  const { data: newPayout, error } = await supabase
    .from('payouts')
    .insert([{ affiliate_id: affiliateId, amount, status: 'Pending' }])
    .select()
    .single();
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(newPayout, { status: 201 });
}
