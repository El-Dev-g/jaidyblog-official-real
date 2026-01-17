import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  const { data: subscriptions, error } = await supabase
    .from('subscriptions')
    .select('*, user:users(name, email)')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const mappedSubscriptions = (subscriptions || []).map(sub => ({
    id: sub.id,
    email: sub.email || sub.user?.email || 'Unknown',
    userId: sub.user_id,
    plan: sub.plan || 'Free',
    status: sub.status || 'Inactive',
    renewalDate: sub.renewal_date,
    stripeCustomerId: sub.stripe_customer_id,
    stripeSubscriptionId: sub.stripe_subscription_id,
    createdAt: sub.created_at,
    user: sub.user ? {
      name: sub.user.name,
      email: sub.user.email,
    } : null,
  }));

  return NextResponse.json(mappedSubscriptions);
}
