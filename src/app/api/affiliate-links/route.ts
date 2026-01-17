import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  const { data: affiliateLinks, error } = await supabase
    .from('affiliate_links')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(affiliateLinks);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();
  const { name, url, image_url, description, price } = body;

  if (!name || !url) {
    return NextResponse.json(
      { error: 'Name and URL are required' },
      { status: 400 }
    );
  }

  const { data: newLink, error } = await supabase
    .from('affiliate_links')
    .insert([{ 
      name, 
      url, 
      image_url: image_url || null,
      description: description || null,
      price: price || null,
      clicks: 0, 
      earnings: 0 
    }])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(newLink, { status: 201 });
}
