import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id, stripe_subscription_id')
    .eq('user_id', user.id)
    .single();

  if (!subscription?.stripe_customer_id) {
    return NextResponse.json(null);
  }

  try {
    const paymentMethods = await stripe.paymentMethods.list({
      customer: subscription.stripe_customer_id,
      type: 'card',
      limit: 1,
    });
    
    if (paymentMethods.data.length > 0) {
      const pm = paymentMethods.data[0];
      return NextResponse.json({
        cardType: pm.card?.brand,
        last4: pm.card?.last4,
        expires: `${pm.card?.exp_month}/${pm.card?.exp_year}`,
      });
    }

    const customer = await stripe.customers.retrieve(subscription.stripe_customer_id, {
      expand: ['invoice_settings.default_payment_method'],
    });

    if (customer.deleted) {
      return NextResponse.json(null);
    }

    let paymentMethod = customer.invoice_settings?.default_payment_method;

    if (!paymentMethod || typeof paymentMethod === 'string') {
      if (subscription.stripe_subscription_id) {
        const stripeSub = await stripe.subscriptions.retrieve(subscription.stripe_subscription_id, {
          expand: ['default_payment_method'],
        });
        paymentMethod = stripeSub.default_payment_method;
      }
    }

    if (!paymentMethod || typeof paymentMethod === 'string') {
      return NextResponse.json(null);
    }

    return NextResponse.json({
      cardType: paymentMethod.card?.brand,
      last4: paymentMethod.card?.last4,
      expires: `${paymentMethod.card?.exp_month}/${paymentMethod.card?.exp_year}`,
    });
  } catch (error) {
    console.error('Error fetching payment method:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST is now handled by Stripe Customer Portal
export async function POST() {
  return NextResponse.json({ error: 'Use Customer Portal' }, { status: 405 });
}
