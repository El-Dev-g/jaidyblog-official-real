import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  
  const url = new URL(decodeURIComponent(id));
  const filePath = url.pathname.split('/media/')[1];

  if (!filePath) {
      return NextResponse.json({ error: 'Invalid media ID format' }, { status: 400 });
  }

  const { error } = await supabase.storage.from('media').remove([filePath]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Media asset deleted successfully' });
}
