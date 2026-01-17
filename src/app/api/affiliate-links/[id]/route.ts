import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// PUT /api/affiliate-links/[id] - Update an affiliate link
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const data = await request.json();

  const { data: updatedLink, error } = await supabase
    .from('affiliate_links')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(updatedLink);
}

// DELETE /api/affiliate-links/[id] - Delete an affiliate link
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { error } = await supabase
    .from('affiliate_links')
    .delete()
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json({ message: 'Link deleted successfully' });
}
