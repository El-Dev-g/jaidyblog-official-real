import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST() {
  const supabase = await createClient();
  const email = process.env.ADMIN_EMAIL;

  if (!email) {
    return NextResponse.json({ error: 'ADMIN_EMAIL environment variable is not set' }, { status: 400 });
  }

  const { data: adminRole, error: roleError } = await supabase
    .from('roles')
    .select('id')
    .eq('name', 'Admin')
    .single();

  if (roleError || !adminRole) {
    return NextResponse.json({ error: 'Admin role not found' }, { status: 500 });
  }

  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .single();

  if (userError || !user) {
    return NextResponse.json({ error: 'User not found. User must sign up first via public signup page.' }, { status: 404 });
  }

  const { data: existingRole } = await supabase
    .from('user_roles')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (existingRole) {
    const { error: updateError } = await supabase
      .from('user_roles')
      .update({ role_id: adminRole.id })
      .eq('user_id', user.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }
  } else {
    const { error: insertError } = await supabase
      .from('user_roles')
      .insert({ user_id: user.id, role_id: adminRole.id });

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ success: true, message: `User ${email} is now an admin` });
}
