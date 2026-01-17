import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { token, password } = await request.json();

  if (!token || !password) {
    return NextResponse.json(
      { error: 'Token and password are required' },
      { status: 400 }
    );
  }

  if (password.length < 6) {
    return NextResponse.json(
      { error: 'Password must be at least 6 characters' },
      { status: 400 }
    );
  }

  const { data: invitation, error: inviteError } = await supabase
    .from('invitations')
    .select('*, roles(*)')
    .eq('token', token)
    .eq('status', 'pending')
    .single();

  if (inviteError || !invitation) {
    return NextResponse.json(
      { error: 'Invalid or expired invitation' },
      { status: 400 }
    );
  }

  if (new Date(invitation.expires_at) < new Date()) {
    await supabase
      .from('invitations')
      .update({ status: 'expired' })
      .eq('id', invitation.id);
    
    return NextResponse.json(
      { error: 'This invitation has expired' },
      { status: 400 }
    );
  }

  const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
    email: invitation.email,
    password,
    email_confirm: true,
    user_metadata: { name: invitation.name },
  });

  if (createError) {
    return NextResponse.json(
      { error: createError.message },
      { status: 500 }
    );
  }

  const userId = newUser.user.id;

  if (invitation.role_id) {
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert({ user_id: userId, role_id: invitation.role_id });

    if (roleError) {
      console.error('Failed to assign role:', roleError);
    }
  }

  await supabase
    .from('invitations')
    .update({ status: 'accepted', updated_at: new Date().toISOString() })
    .eq('id', invitation.id);

  return NextResponse.json({
    success: true,
    message: 'Account created successfully',
    email: invitation.email,
  });
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json(
      { error: 'Token is required' },
      { status: 400 }
    );
  }

  const { data: invitation, error } = await supabase
    .from('invitations')
    .select('id, email, name, status, expires_at, roles(name)')
    .eq('token', token)
    .single();

  if (error || !invitation) {
    return NextResponse.json(
      { error: 'Invalid invitation' },
      { status: 404 }
    );
  }

  if (invitation.status !== 'pending') {
    return NextResponse.json(
      { error: 'This invitation has already been used or expired', status: invitation.status },
      { status: 400 }
    );
  }

  if (new Date(invitation.expires_at) < new Date()) {
    return NextResponse.json(
      { error: 'This invitation has expired', status: 'expired' },
      { status: 400 }
    );
  }

  return NextResponse.json({
    email: invitation.email,
    name: invitation.name,
    role: invitation.roles?.name || 'Member',
  });
}
