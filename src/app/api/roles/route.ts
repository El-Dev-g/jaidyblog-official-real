import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/roles - Fetch all roles
export async function GET() {
  const supabase = await createClient();
  const { data: roles, error } = await supabase.from('roles').select('*');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(roles);
}
