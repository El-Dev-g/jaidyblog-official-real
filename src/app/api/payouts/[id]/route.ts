import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// PUT /api/payouts/[id] - Update a payout's status
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { status } = await request.json();

  if (!['Pending', 'Paid', 'Rejected'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }
  
  const updateData: { status: string; paid_at?: string } = { status };
  if (status === 'Paid') {
    updateData.paid_at = new Date().toISOString();
  }

  const { data: updatedPayout, error } = await supabase
    .from('payouts')
    .update(updateData)
    .eq('id', id)
    .select('*, affiliate:affiliates(*)')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(updatedPayout);
}
