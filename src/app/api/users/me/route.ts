import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import type { User } from '@/lib/types';

export async function GET() {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();

  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let { data: userData, error: userError } = await supabase
    .from('users')
    .select('*, user_roles(*, roles(*)), subscriptions(*)')
    .eq('id', authUser.id)
    .single();

  if (userError || !userData) {
    const name = authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User';
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({
        id: authUser.id,
        email: authUser.email,
        name: name,
      })
      .select('*, user_roles(*, roles(*)), subscriptions(*)')
      .single();
    
    if (insertError || !newUser) {
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }
    userData = newUser;
  }

  // subscriptions can be an array or single object depending on the FK relationship
  const subscriptions = Array.isArray(userData.subscriptions) 
    ? userData.subscriptions 
    : userData.subscriptions 
      ? [userData.subscriptions] 
      : [];
  
  const activeSubscription = subscriptions.find(
    (sub: any) => sub.status?.toLowerCase() === 'active' || sub.status?.toLowerCase() === 'cancelling'
  ) || subscriptions[0] || null;

  const user: User & { subscription?: any } = {
    ...userData,
    roles: userData.user_roles?.map((ur: any) => ur.roles).filter(Boolean) || [],
    subscription: activeSubscription
  };

  return NextResponse.json(user);
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();

  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { name, email, avatar, avatar_url } = await request.json();

  const updateData: any = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (avatar !== undefined) updateData.avatar = avatar;
  if (avatar_url !== undefined) updateData.avatar_url = avatar_url;

  const { data, error } = await supabase
    .from('users')
    .update(updateData)
    .eq('id', authUser.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Also update auth email if changed (Supabase handles this with confirmation if enabled)
  if (email && email !== authUser.email) {
    await supabase.auth.updateUser({ email });
  }

  return NextResponse.json(data);
}
