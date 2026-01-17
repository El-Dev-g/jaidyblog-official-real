import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';

// POST /api/affiliates/register - Register a new affiliate
export async function POST(request: Request) {
  const supabase = await createClient();
  const { name, email, website } = await request.json();

  if (!name || !email || !website) {
    return NextResponse.json(
      { error: 'Name, email, and website are required' },
      { status: 400 }
    );
  }

  const referral_code = randomBytes(4).toString('hex');

  const { data: newAffiliate, error } = await supabase
    .from('affiliates')
    .insert([
      { name, email, website, status: 'Pending', referral_code }
    ])
    .select()
    .single();

  if (error) {
    if (error.code === '23505') { // unique constraint violation
        return NextResponse.json({ error: 'This email is already registered as an affiliate.' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // In a real app, you would send an email to the admin for approval
  // and an email to the user confirming their application.

  return NextResponse.json(newAffiliate, { status: 201 });
}
