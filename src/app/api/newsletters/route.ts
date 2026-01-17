import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/newsletters - Fetch all newsletters
export async function GET() {
  const supabase = await createClient();
  const { data: newsletters, error } = await supabase
    .from('newsletters')
    .select('*')
    .order('sentAt', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(newsletters);
}

// POST /api/newsletters - Create a new newsletter
export async function POST(request: Request) {
  const supabase = await createClient();
  const { subject, content } = await request.json();

  if (!subject || !content) {
    return NextResponse.json(
      { error: 'Subject and content are required' },
      { status: 400 }
    );
  }

  const { data: newNewsletter, error } = await supabase
    .from('newsletters')
    .insert([{ subject, content, sentAt: new Date().toISOString() }])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Here you would add logic to actually send the email to all subscribers
  console.log(`(Simulated) Sending newsletter "${subject}" to all subscribers.`);

  return NextResponse.json(newNewsletter, { status: 201 });
}
