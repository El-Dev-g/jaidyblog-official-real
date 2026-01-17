import { createClient } from '@/utils/supabase/server';
import { stripe } from '@/lib/stripe';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
    }

    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_subscription_id')
      .eq('user_id', user.id)
      .single();

    if (!subscription?.stripe_subscription_id) {
      return NextResponse.json({ error: 'No subscription found' }, { status: 404 });
    }

    const stripeSub = await stripe.subscriptions.retrieve(subscription.stripe_subscription_id);

    if (stripeSub.status === 'active' || stripeSub.status === 'trialing') {
      await supabase
        .from('subscriptions')
        .update({
          status: 'Active',
          renewal_date: new Date(stripeSub.current_period_end * 1000).toISOString(),
        })
        .eq('user_id', user.id);

      return NextResponse.json({ status: 'active' });
    }

    return NextResponse.json({ status: stripeSub.status });
  } catch (error) {
    console.error('Error confirming subscription:', error);
    return NextResponse.json({ error: 'Failed to confirm subscription' }, { status: 500 });
  }
}
