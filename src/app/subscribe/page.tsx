'use client';

import { PublicHeader } from '@/components/blog/public-header';
import { PublicFooter } from '@/components/blog/public-footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Info, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { ExpandableBanner } from '@/components/expandable-banner';
import { useSubscription } from '@/hooks/use-subscription';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const tiers = [
  {
    name: 'Premium',
    price: '$10',
    priceSuffix: '/ month',
    features: [
      { text: 'Unlimited access to all articles' },
      { text: 'Exclusive premium content' },
      { text: 'Ad-free reading experience' },
      { 
        text: 'Support independent writing',
        isLink: true,
        href: '/about',
        tooltip: "Learn more about our mission"
      },
    ],
    cta: 'Upgrade to Premium',
    isCurrent: false,
    href: '/login',
  },
];

function CheckoutForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || !isReady) return;

    setIsProcessing(true);
    setErrorMessage(null);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/account/billing',
      },
      redirect: 'if_required',
    });

    if (error) {
      setErrorMessage(error.message || 'Payment failed. Please try again.');
      setIsProcessing(false);
    } else {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="min-h-[200px] max-h-[400px] overflow-y-auto rounded-lg border border-border p-4 bg-background">
        <PaymentElement onReady={() => setIsReady(true)} />
      </div>
      {errorMessage && (
        <div className="flex items-center gap-2 text-destructive text-sm p-3 rounded-md bg-destructive/10">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
      <Button 
        type="submit" 
        disabled={!stripe || !elements || isProcessing || !isReady} 
        className="w-full" 
        size="lg"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          'Subscribe - $10/month'
        )}
      </Button>
    </form>
  );
}

function SubscriptionCheckout() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    async function createSubscription() {
      try {
        const res = await fetch('/api/subscriptions/create-subscription', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Failed to create subscription');
        }

        setClientSecret(data.clientSecret);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsLoading(false);
      }
    }

    createSubscription();
  }, []);

  const handlePaymentSuccess = async () => {
    try {
      await fetch('/api/subscriptions/confirm', { method: 'POST' });
    } catch (e) {
      console.error('Failed to confirm subscription:', e);
    }
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <Card className="border-primary">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <CheckCircle2 className="h-16 w-16 text-primary mx-auto" />
            <h3 className="text-2xl font-bold font-headline">Welcome to Premium!</h3>
            <p className="text-muted-foreground">
              Your subscription is now active. Enjoy unlimited access to all premium content.
            </p>
            <Button asChild className="mt-4">
              <Link href="/account/billing">Go to Billing</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="border-primary">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Setting up your subscription...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <AlertCircle className="h-16 w-16 text-destructive mx-auto" />
            <h3 className="text-xl font-bold">Something went wrong</h3>
            <p className="text-muted-foreground">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!clientSecret) {
    return null;
  }

  return (
    <Card className="border-primary">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-headline">Complete Your Purchase</CardTitle>
        <CardDescription>
          <span className="text-4xl font-bold">$10</span>
          <span className="text-muted-foreground">/ month</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Elements 
          stripe={stripePromise} 
          options={{
            clientSecret,
            appearance: {
              theme: 'stripe',
              variables: {
                colorPrimary: 'hsl(var(--primary))',
                borderRadius: '8px',
              },
            },
          }}
        >
          <CheckoutForm onSuccess={handlePaymentSuccess} />
        </Elements>
      </CardContent>
    </Card>
  );
}

export default function SubscribePage() {
  const { isAuthenticated, isLoading } = useSubscription();

  return (
    <div className="bg-background text-foreground">
      <ExpandableBanner />
      <PublicHeader />
      <main className="w-full py-12">
        <div className="max-w-4xl mx-auto px-4 lg:px-6">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold font-headline mt-4 mb-4">
              {isAuthenticated ? 'Subscribe to Premium' : 'Choose Your Plan'}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {isAuthenticated 
                ? 'Complete your payment to unlock unlimited access.' 
                : 'Support our work and get unlimited access to all of our content.'}
            </p>
          </div>

          <div className="mt-12 max-w-lg mx-auto">
            {isLoading ? (
              <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : isAuthenticated ? (
              <SubscriptionCheckout />
            ) : (
              <div className="grid grid-cols-1 gap-8">
                {tiers.map((tier) => (
                  <Card key={tier.name} className="border-primary">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-2xl font-headline">{tier.name}</CardTitle>
                      <CardDescription>
                        <span className="text-4xl font-bold">{tier.price}</span>
                        {tier.priceSuffix && <span className="text-muted-foreground">{tier.priceSuffix}</span>}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <ul className="space-y-3">
                        {tier.features.map((feature) => (
                          <li key={feature.text} className="flex items-center gap-2">
                            <Check className="h-5 w-5 text-primary flex-shrink-0" />
                            {feature.isLink ? (
                               <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Link href={feature.href || '#'} className="text-muted-foreground underline hover:text-primary transition-colors flex items-center gap-1">
                                      <span>{feature.text}</span>
                                      <Info className="h-4 w-4" />
                                    </Link>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{feature.tooltip}</p>
                                  </TooltipContent>
                                </Tooltip>
                               </TooltipProvider>
                            ) : (
                              <span className="text-muted-foreground">{feature.text}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                    <CardFooter>
                      <Button
                        className="w-full"
                        variant="default"
                        size="lg"
                        asChild
                      >
                        <Link href="/login?redirect=/subscribe">{tier.cta}</Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
