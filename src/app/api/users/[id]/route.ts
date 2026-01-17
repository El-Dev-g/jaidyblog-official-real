import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import type { User } from '@/lib/types';


// GET /api/users/[id] - Fetch a single user with their roles
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: userData, error } = await supabase
    .from('users')
    .select('*, user_roles(*, roles(*))')
    .eq('id', id)
    .single();

  if (error) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  
  const user: User = {
    ...userData,
    roles: userData.user_roles.map((ur: { roles: unknown }) => ur.roles).filter(Boolean)
  };


  return NextResponse.json(user);
}

// PUT /api/users/[id] - Update a user and their role
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { role_id, ...userData } = await request.json();

  const { data: updatedUser, error: userError } = await supabase
    .from('users')
    .update(userData)
    .eq('id', id)
    .select()
    .single();

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 404 });
  }

  if (role_id) {
    // Upsert the user_roles mapping
    const { error: roleError } = await supabase
      .from('user_roles')
      .upsert({ user_id: id, role_id: role_id }, { onConflict: 'user_id' });
    
    if (roleError) {
      return NextResponse.json({ error: roleError.message }, { status: 500 });
    }
  }
  
  // Refetch the user with the new role
  const { data: finalUserData, error: finalError } = await supabase
    .from('users')
    .select('*, user_roles(*, roles(*))')
    .eq('id', id)
    .single();

  if (finalError) {
     return NextResponse.json({ error: finalError.message }, { status: 500 });
  }
  
  const finalUser: User = {
    ...finalUserData,
    roles: finalUserData.user_roles.map((ur: { roles: unknown }) => ur.roles).filter(Boolean)
  };

  return NextResponse.json(finalUser);
}

// DELETE /api/users/[id] - Delete a user
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  
  // This is a more advanced operation. In a real app, you might want to handle
  // re-assigning posts, or have a cascade delete set up in your database.
  // For now, we'll just delete the user, which should cascade via DB constraints.
  const { error } = await supabase.auth.admin.deleteUser(id);

  if (error) {
    // Fallback for cases where auth deletion fails or isn't desired
    const { error: dbError } = await supabase.from('users').delete().eq('id', id);
     if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ message: 'User deleted successfully' });
}
