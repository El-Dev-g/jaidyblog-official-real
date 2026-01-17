'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, Calendar, Mail, RefreshCw, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { Subscription } from '@/lib/types';
import { format } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

type PaymentHistory = { id: string; date: string; amount: number; status: 'Paid' | 'Failed' };
type PaymentMethod = { brand: string; last4: string; expMonth: number; expYear: number } | null;

type SubscriptionWithDetails = Subscription & {
  paymentHistory: PaymentHistory[];
  paymentMethod: PaymentMethod;
  createdAt?: string;
};

const getStatusBadge = (status: string) => {
  switch(status) {
    case 'Active': return <Badge variant="secondary">{status}</Badge>;
    case 'Cancelled': return <Badge variant="outline">{status}</Badge>;
    case 'Past Due': return <Badge variant="destructive">{status}</Badge>;
    case 'Pending': return <Badge variant="default">{status}</Badge>;
    case 'Cancelling': return <Badge variant="outline">{status}</Badge>;
    default: return <Badge>{status}</Badge>;
  }
};

export default function SubscriptionDetailPage() {
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [subscription, setSubscription] = useState<SubscriptionWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    async function fetchSubscription() {
      try {
        const response = await fetch(`/api/subscriptions/${id}`);
        if (!response.ok) throw new Error('Subscription not found');
        const data = await response.json();
        setSubscription(data);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load subscription details.' });
        router.push('/admin/subscriptions');
      } finally {
        setIsLoading(false);
      }
    }
    fetchSubscription();
  }, [id, toast, router]);
  
  const handleCancelSubscription = async () => {
    if (!subscription) return;
    try {
        const response = await fetch(`/api/subscriptions/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to cancel subscription');
        const updatedSubscription = await response.json();
        setSubscription(prev => prev ? { ...prev, ...updatedSubscription } : null);
        toast({ title: "Subscription Cancelled", description: "The subscription has been successfully cancelled."});
    } catch(error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not cancel the subscription.' });
    } finally {
        setIsCancelDialogOpen(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }
  
  if (!subscription) {
    return <div className="text-center p-8">Subscription not found.</div>;
  }

  const isActive = subscription.status === 'Active';

  return (
    <>
        <div className="space-y-6">
            <Button variant="ghost" onClick={() => router.push('/admin/subscriptions')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to all subscriptions
            </Button>
      
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-2">
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle className="text-2xl font-bold">{subscription.plan}</CardTitle>
                                <CardDescription>Subscription Details</CardDescription>
                            </div>
                            {getStatusBadge(subscription.status)}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3 text-sm">
                            <Mail className="h-5 w-5 text-muted-foreground" />
                            <a href={`mailto:${subscription.email}`} className="text-primary hover:underline">{subscription.email}</a>
                        </div>
                        {isActive && subscription.renewalDate && (
                            <div className="flex items-center gap-3 text-sm">
                                <RefreshCw className="h-5 w-5 text-muted-foreground" />
                                <span>Next renewal on {format(new Date(subscription.renewalDate), 'MMMM d, yyyy')}</span>
                            </div>
                        )}
                        <div className="flex items-center gap-3 text-sm">
                            <Calendar className="h-5 w-5 text-muted-foreground" />
                            <span>Subscribed since {subscription.createdAt ? format(new Date(subscription.createdAt), 'MMMM yyyy') : 'Unknown'}</span>
                        </div>
                        {isActive && (
                             <div className="border-t pt-4">
                                <Button variant="destructive" onClick={() => setIsCancelDialogOpen(true)}>Cancel Subscription</Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><CreditCard /> Payment Method</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                        {subscription.paymentMethod ? (
                            <>
                                <p className="font-medium capitalize">{subscription.paymentMethod.brand} ending in {subscription.paymentMethod.last4}</p>
                                <p className="text-muted-foreground">Expires {subscription.paymentMethod.expMonth}/{subscription.paymentMethod.expYear}</p>
                            </>
                        ) : (
                            <p className="text-muted-foreground">No payment method on file.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {subscription.paymentHistory && subscription.paymentHistory.length > 0 ? (
                                subscription.paymentHistory.map(payment => (
                                    <TableRow key={payment.id}>
                                        <TableCell>{format(new Date(payment.date), 'MMMM d, yyyy')}</TableCell>
                                        <TableCell>
                                            <Badge variant={payment.status === 'Paid' ? 'secondary' : 'destructive'}>
                                                {payment.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-medium">
                                            ${payment.amount.toFixed(2)}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground h-24">
                                        No payment history available.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>

        <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
            <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                This will cancel the subscription for {subscription.email}. They will lose access at the end of the current billing period.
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
