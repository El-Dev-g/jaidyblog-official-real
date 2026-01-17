'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Download, Loader2, ExternalLink, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useSubscription } from '@/hooks/use-subscription';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface Invoice {
  id: string;
  date: string;
  amount: string;
  status: 'Paid' | 'Failed' | 'Pending';
  pdf_url?: string;
}

interface PaymentMethod {
  cardType: string;
  last4: string;
  expires: string;
}

function PaymentMethodForm({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: submitError.message || 'An error occurred.',
        });
        setIsProcessing(false);
        return;
      }

      const { error, setupIntent } = await stripe.confirmSetup({
        elements,
        redirect: 'if_required',
        confirmParams: {
          return_url: `${window.location.origin}/account/billing`,
        },
      });

      if (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message || 'Failed to save payment method.',
        });
      } else if (setupIntent && setupIntent.status === 'succeeded') {
        toast({
          title: 'Payment Method Added',
          description: 'Your payment method has been saved successfully.',
        });
        onSuccess();
      }
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="max-h-[400px] overflow-y-auto">
        <PaymentElement 
          onReady={() => setIsReady(true)}
          options={{
            layout: 'tabs',
          }}
        />
      </div>
      {!isReady && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}
      <div className="flex gap-3 pt-4">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={!stripe || !elements || isProcessing || !isReady}
          className="flex-1"
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Payment Method'
          )}
        </Button>
      </div>
    </form>
  );
}

export default function BillingPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: isSubscriptionLoading } = useSubscription();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPortalLoading, setIsPortalLoading] = useState(false);
  const [isCancelAlertOpen, setIsCancelAlertOpen] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isCreatingSetupIntent, setIsCreatingSetupIntent] = useState(false);
  const [paymentMethodSuccess, setPaymentMethodSuccess] = useState(false);

  const fetchBillingData = async () => {
    if (!isAuthenticated) return;
    try {
      const [subRes, invoicesRes, pmRes] = await Promise.all([
        fetch('/api/subscriptions/user-subscription'),
        fetch('/api/invoices'),
        fetch('/api/payment-methods')
      ]);

      if (!subRes.ok || !invoicesRes.ok || !pmRes.ok) {
        throw new Error('Failed to fetch billing data');
      }

      const subData = await subRes.json();
      const invoicesData = await invoicesRes.json();
const pmData = await pmRes.json();

        setSubscriptionStatus(subData.status);
        setInvoices(invoicesData);
        setPaymentMethod(pmData && pmData.cardType ? pmData : null);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not load your billing information.' });
    } finally {
      setIsLoading(false);
    }
  };
    
  useEffect(() => {
    if (!isSubscriptionLoading) {
      if (isAuthenticated) {
        fetchBillingData();
      } else {
        setIsLoading(false);
      }
    }
  }, [isAuthenticated, isSubscriptionLoading, toast]);

  const handleCancelSubscription = async () => {
    try {
        const res = await fetch('/api/subscriptions/user-subscription', { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to cancel subscription.');
        const data = await res.json();
        setSubscriptionStatus(data.status);
        setIsCancelAlertOpen(false);
        toast({
          title: 'Subscription Cancelled',
          description: 'Your subscription will be cancelled at the end of the current billing cycle.',
        });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: (error as Error).message });
    }
  };

  const handleOpenPortal = async () => {
    setIsPortalLoading(true);
    try {
      const res = await fetch('/api/subscriptions/customer-portal', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to open billing portal');
      
      window.location.href = data.url;
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: (error as Error).message,
      });
      setIsPortalLoading(false);
    }
  };

  const handleAddPaymentMethod = async () => {
    setIsCreatingSetupIntent(true);
    setShowPaymentForm(true);
    
    try {
      const res = await fetch('/api/payment-methods/setup-intent', {
        method: 'POST',
      });
      
      if (!res.ok) {
        throw new Error('Failed to initialize payment form');
      }
      
      const data = await res.json();
      setClientSecret(data.clientSecret);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: (error as Error).message,
      });
      setShowPaymentForm(false);
    } finally {
      setIsCreatingSetupIntent(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPaymentForm(false);
    setClientSecret(null);
    setPaymentMethodSuccess(true);
    fetchBillingData();
    
    setTimeout(() => {
      setPaymentMethodSuccess(false);
    }, 5000);
  };

  const handleCancelPaymentForm = () => {
    setShowPaymentForm(false);
    setClientSecret(null);
  };
    
  if (isLoading || isSubscriptionLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold">Please log in to view billing.</h2>
        <Button asChild className="mt-4">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  const isActive = subscriptionStatus === 'active';
  const isCancelling = subscriptionStatus === 'cancelling';

  return (
    <>
      <div className="space-y-8">
        <div>
          <Button variant="ghost" asChild>
            <Link href="/account">&larr; Back to My Account</Link>
          </Button>
          <h1 className="text-4xl font-bold font-headline mt-4">Billing</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Subscription Plan</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {isActive || isCancelling ? (
              <>
                <div>
                  <h4 className="font-semibold">Premium Monthly Plan</h4>
                  <p className="text-muted-foreground text-sm">
                    {isCancelling 
                      ? 'Your subscription is active but will end soon.' 
                      : 'You are billed $10.00 per month.'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleOpenPortal} disabled={isPortalLoading}>
                    {isPortalLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ExternalLink className="h-4 w-4 mr-2" />}
                    Manage Plan
                  </Button>
                  {isActive && (
                    <Button variant="ghost" onClick={() => setIsCancelAlertOpen(true)} className="text-destructive hover:text-destructive">
                      Cancel
                    </Button>
                  )}
                </div>
              </>
            ) : (
                 <div className="w-full flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-muted-foreground">No Active Subscription</h4>
                    <p className="text-muted-foreground text-sm">Upgrade to Premium to unlock all features.</p>
                  </div>
                  <Button asChild>
                    <Link href="/subscribe">Upgrade to Premium</Link>
                  </Button>
                </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
            <CardDescription>
              {showPaymentForm 
                ? 'Enter your card details below' 
                : 'Manage your saved payment methods'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {showPaymentForm ? (
              <div className="space-y-4">
                {isCreatingSetupIntent || !clientSecret ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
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
                    <PaymentMethodForm 
                      onSuccess={handlePaymentSuccess}
                      onCancel={handleCancelPaymentForm}
                    />
                  </Elements>
                )}
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                {paymentMethodSuccess && (
                  <div className="w-full flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800 mb-4">
                    <CheckCircle className="h-5 w-5" />
                    <span>Payment method saved successfully!</span>
                  </div>
                )}
                {paymentMethod && paymentMethod.cardType ? (
                  <>
                    <div className="flex items-center gap-4">
                      <CreditCard className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <h4 className="font-semibold">{paymentMethod.cardType.toUpperCase()} ending in {paymentMethod.last4}</h4>
                        <p className="text-muted-foreground text-sm">Expires {paymentMethod.expires}</p>
                      </div>
                    </div>
                    <Button variant="outline" onClick={handleAddPaymentMethod}>
                      Update Payment Method
                    </Button>
                  </>
                ) : (
                  <div className="w-full flex justify-between items-center">
                    <p className="text-muted-foreground">No payment method on file.</p>
                    <Button variant="outline" onClick={handleAddPaymentMethod}>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Add Payment Method
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoice History</CardTitle>
            <CardDescription>View and download your past invoices.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium truncate max-w-[150px]">{invoice.id}</TableCell>
                    <TableCell>{invoice.date}</TableCell>
                    <TableCell>
                      <Badge variant={invoice.status === 'Paid' ? 'secondary' : invoice.status === 'Pending' ? 'outline' : 'destructive'}>{invoice.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{invoice.amount}</TableCell>
                    <TableCell className="text-right">
                       {invoice.pdf_url ? (
                         <Button variant="ghost" size="icon" asChild>
                           <a href={invoice.pdf_url} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download invoice</span>
                           </a>
                         </Button>
                       ) : (
                         <Button variant="ghost" size="icon" disabled>
                           <Download className="h-4 w-4" />
                         </Button>
                       )}
                    </TableCell>
                  </TableRow>
                ))}
                 {invoices.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                            No invoice history.
                        </TableCell>
                    </TableRow>
                 )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={isCancelAlertOpen} onOpenChange={setIsCancelAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will cancel your Premium Monthly Plan. You will lose access to premium content at the end of your current billing cycle.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelSubscription} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Yes, Cancel
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
