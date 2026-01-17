import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: subscription, error } = await supabase
    .from('subscriptions')
    .select('*, user:users(name, email)')
    .eq('id', id)
    .single();

  if (error || !subscription) {
    return NextResponse.json(
      { error: 'Subscription not found' },
      { status: 404 }
    );
  }

  let paymentHistory: any[] = [];
  let paymentMethod = null;

  if (subscription.stripe_customer_id) {
    try {
      const invoices = await stripe.invoices.list({
        customer: subscription.stripe_customer_id,
        limit: 10,
      });

      paymentHistory = invoices.data.map(invoice => ({
        id: invoice.id,
        date: new Date(invoice.created * 1000).toISOString(),
        amount: invoice.amount_paid / 100,
        status: invoice.status === 'paid' ? 'Paid' : 'Failed',
      }));

      const customer = await stripe.customers.retrieve(subscription.stripe_customer_id, {
        expand: ['invoice_settings.default_payment_method'],
      });

      if (!customer.deleted) {
        const pm = customer.invoice_settings?.default_payment_method;
        if (pm && typeof pm !== 'string' && pm.card) {
          paymentMethod = {
            brand: pm.card.brand,
            last4: pm.card.last4,
            expMonth: pm.card.exp_month,
            expYear: pm.card.exp_year,
          };
        }
      }
    } catch (stripeError) {
      console.error('Stripe error:', stripeError);
    }
  }

  const mappedSubscription = {
    id: subscription.id,
    email: subscription.email || subscription.user?.email || 'Unknown',
    userId: subscription.user_id,
    plan: subscription.plan || 'Free',
    status: subscription.status || 'Inactive',
    renewalDate: subscription.renewal_date,
    stripeCustomerId: subscription.stripe_customer_id,
    stripeSubscriptionId: subscription.stripe_subscription_id,
    createdAt: subscription.created_at,
    user: subscription.user ? {
      name: subscription.user.name,
      email: subscription.user.email,
    } : null,
    paymentHistory,
    paymentMethod,
  };

  return NextResponse.json(mappedSubscription);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_subscription_id')
    .eq('id', id)
    .single();

  if (subscription?.stripe_subscription_id) {
    try {
      await stripe.subscriptions.update(subscription.stripe_subscription_id, {
        cancel_at_period_end: true,
      });
    } catch (stripeError) {
      console.error('Stripe cancellation error:', stripeError);
    }
  }

  const { data: updatedSubscription, error } = await supabase
    .from('subscriptions')
    .update({ status: 'Cancelled' })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: 'Could not cancel subscription' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    id: updatedSubscription.id,
    email: updatedSubscription.email,
    plan: updatedSubscription.plan,
    status: updatedSubscription.status,
    renewalDate: updatedSubscription.renewal_date,
  });
}
