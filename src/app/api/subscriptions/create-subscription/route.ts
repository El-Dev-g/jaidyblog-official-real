import { createClient } from '@/utils/supabase/server';
import { stripe, PREMIUM_PRICE_ID } from '@/lib/stripe';
import { NextResponse } from 'next/server';
import type Stripe from 'stripe';

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return NextResponse.json({ error: 'User not authenticated' }, { status: 401 });
    }

    const { data: existingSub } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id, stripe_subscription_id, status')
      .eq('user_id', user.id)
      .single();

    if (existingSub?.status?.toLowerCase() === 'active') {
      return NextResponse.json({ error: 'Already have an active subscription' }, { status: 400 });
    }

    let customerId = existingSub?.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;
    }

    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: PREMIUM_PRICE_ID }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: { supabase_user_id: user.id },
    });

    // Cast to any because the property is available due to the 'expand' parameter above,
    // but the default Stripe types don't always reflect expanded properties correctly.
    const invoice = subscription.latest_invoice as any;
    const clientSecret = invoice?.payment_intent?.client_secret;

    if (!clientSecret) {
      return NextResponse.json({ error: 'Failed to create payment intent' }, { status: 500 });
    }

    if (existingSub) {
      await supabase
        .from('subscriptions')
        .update({
          stripe_customer_id: customerId,
          stripe_subscription_id: subscription.id,
          status: 'Pending',
        })
        .eq('user_id', user.id);
    } else {
      await supabase.from('subscriptions').insert({
        user_id: user.id,
        email: user.email,
        plan: 'Premium',
        status: 'Pending',
        stripe_customer_id: customerId,
        stripe_subscription_id: subscription.id,
      });
    }

    return NextResponse.json({
      subscriptionId: subscription.id,
      clientSecret,
    });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}
