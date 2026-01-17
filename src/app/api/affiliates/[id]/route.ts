import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// PUT /api/affiliates/[id] - Update an affiliate's status
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { status } = await request.json();

  if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const { data: updatedAffiliate, error } = await supabase
    .from('affiliates')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }
  
  // In a real app, send an email to the affiliate about their status change.

  return NextResponse.json(updatedAffiliate);
}
