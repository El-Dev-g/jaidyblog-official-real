import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();

  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: userData, error } = await supabase
    .from('users')
    .select('link_in_bio_data')
    .eq('id', authUser.id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(userData?.link_in_bio_data || {});
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();

  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const linkInBioData = await request.json();

  const { data, error } = await supabase
    .from('users')
    .update({ link_in_bio_data: linkInBioData })
    .eq('id', authUser.id)
    .select('link_in_bio_data')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data?.link_in_bio_data || {});
}
