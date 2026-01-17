import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/partnerships - Fetch all partnership inquiries
export async function GET() {
  const supabase = await createClient();
  const { data: inquiries, error } = await supabase
    .from('inquiries')
    .select('*');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(inquiries);
}

// POST /api/partnerships - Create a new inquiry
export async function POST(request: Request) {
  const supabase = await createClient();
  const { companyName, contactPerson, email, website } = await request.json();

  if (!companyName || !email) {
    return NextResponse.json(
      { error: 'Company name and email are required' },
      { status: 400 }
    );
  }

  const { data: newInquiry, error } = await supabase
    .from('inquiries')
    .insert([
      {
        companyName,
        contactPerson,
        email,
        website,
        status: 'New',
      },
    ])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(newInquiry, { status: 201 });
}
