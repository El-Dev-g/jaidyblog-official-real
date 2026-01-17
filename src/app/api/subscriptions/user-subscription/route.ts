import { createClient } from '@/utils/supabase/server';
import { createClient as createServiceClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

// GET /api/subscriptions/user-subscription - Fetch the current user's subscription status
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
  }
  
  // Use service role client to bypass any RLS restrictions
  const serviceClient = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  
  const { data: subscription, error } = await serviceClient
    .from('subscriptions')
    .select('status')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !subscription || !subscription.status) {
    return NextResponse.json({ status: 'inactive' });
  }

  return NextResponse.json({ status: subscription.status.toLowerCase() });
}

// DELETE /api/subscriptions/user-subscription - Cancel the current user's subscription
export async function DELETE() {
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
      return NextResponse.json({ error: 'No active subscription found' }, { status: 404 });
    }

    try {
      // Cancel the subscription at the end of the period
      await stripe.subscriptions.update(subscription.stripe_subscription_id, {
        cancel_at_period_end: true,
      });

      // Update database status
      const { data, error } = await supabase
        .from('subscriptions')
        .update({ status: 'Cancelling' }) // Or 'Active' with a 'cancel_at' date
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return NextResponse.json({ status: data.status.toLowerCase() });
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      return NextResponse.json({ error: 'Failed to cancel subscription.' }, { status: 500 });
    }
}
