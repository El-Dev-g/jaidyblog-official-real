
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
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Copy, Users, MousePointerClick, DollarSign } from 'lucide-react';
import { useSubscription } from '@/hooks/use-subscription';
import { Badge } from '@/components/ui/badge';
import type { Payout } from '@/lib/types';

interface AffiliateData {
  id: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Not Applied';
  referral_code: string;
  referrals: number;
  conversions: number;
  earnings: number;
}

export function AffiliateDashboard() {
    const { toast } = useToast();
    const { user, isLoading: isUserLoading } = useSubscription();
    const [isLoading, setIsLoading] = useState(true);
    const [affiliateData, setAffiliateData] = useState<AffiliateData | null>(null);
    const [payouts, setPayouts] = useState<Payout[]>([]);
    const [isRequesting, setIsRequesting] = useState(false);

    useEffect(() => {
        async function fetchAffiliateData() {
            if (!isUserLoading && user) {
                try {
                    const response = await fetch(`/api/affiliates/me`);
                    if (!response.ok) {
                        if (response.status === 404) {
                            setAffiliateData({ id: '', status: 'Not Applied', referral_code: '', referrals: 0, conversions: 0, earnings: 0 });
                            return;
                        }
                        throw new Error('Failed to fetch affiliate data.');
                    }
                    const data = await response.json();
                    setAffiliateData(data);
                    
                    if (data.status === 'Approved') {
                        const payoutsRes = await fetch(`/api/payouts/affiliate/${data.id}`);
                        if (payoutsRes.ok) {
                            setPayouts(await payoutsRes.json());
                        }
                    }

                } catch (error) {
                     toast({ variant: 'destructive', title: 'Error', description: 'Could not load your affiliate information.' });
                } finally {
                    setIsLoading(false);
                }
            } else if (!isUserLoading && !user) {
                setIsLoading(false);
            }
        }
        fetchAffiliateData();
    }, [toast, user, isUserLoading]);
    
    const blogUrl = 'jaidyblog.com';
    const referralLink = affiliateData?.referral_code ? `https://${blogUrl}/?ref=${affiliateData.referral_code}` : '';
    
    const totalPaid = payouts.filter(p => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = payouts.filter(p => p.status === 'Pending').reduce((sum, p) => sum + p.amount, 0);
    const availableForPayout = (affiliateData?.earnings || 0) - totalPaid - pendingAmount;

    const handlePayoutRequest = async () => {
        if (!affiliateData || availableForPayout <= 0) return;
        setIsRequesting(true);
        try {
            const response = await fetch('/api/payouts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ affiliateId: affiliateData.id, amount: availableForPayout }),
            });
            if (!response.ok) throw new Error('Failed to request payout.');
            const newPayout = await response.json();
            setPayouts(prev => [newPayout, ...prev]);
            toast({ title: 'Payout Requested', description: `Your request for $${availableForPayout.toFixed(2)} has been submitted.` });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not request payout.' });
        } finally {
            setIsRequesting(false);
        }
    };
    
    const copyToClipboard = () => {
        if (!referralLink) return;
        navigator.clipboard.writeText(referralLink);
        toast({
            title: "Copied to clipboard!",
            description: "Your referral link has been copied."
        });
    }
    
    if (isLoading || isUserLoading) {
        return <Card><CardContent className="p-6 flex items-center justify-center min-h-[200px]"><Loader2 className="animate-spin h-8 w-8 text-primary" /></CardContent></Card>
    }

    if (!affiliateData || affiliateData.status === 'Not Applied') {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Join our Affiliate Program</CardTitle>
                    <CardDescription>Earn rewards by sharing Jaidyblog.</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="mb-4">You are not currently an affiliate.</p>
                    <Button asChild>
                        <a href="/affiliate-program">Apply Now</a>
                    </Button>
                </CardContent>
            </Card>
        );
    }
    
    if (affiliateData.status === 'Pending') {
         return (
             <Card>
                <CardHeader>
                    <CardTitle>Application Pending</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-muted-foreground">
                    <p>Your affiliate application is currently under review. We'll notify you by email once a decision has been made.</p>
                </CardContent>
            </Card>
        );
    }
    
     if (affiliateData.status === 'Rejected') {
         return (
             <Card>
                <CardHeader>
                    <CardTitle>Application Status</CardTitle>
                </CardHeader>
                <CardContent className="text-center text-muted-foreground">
                    <p>We appreciate your interest, but we are unable to approve your affiliate application at this time.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>Your Affiliate Dashboard</CardTitle>
                        <CardDescription>Share your link to earn rewards.</CardDescription>
                    </div>
                    <Badge variant="secondary">Approved</Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h4 className="font-medium mb-2">Your Personal Referral Link</h4>
                    <div className="flex gap-2">
                        <Input value={referralLink} readOnly />
                        <Button onClick={copyToClipboard} disabled={!referralLink}>
                            <Copy className="mr-2 h-4 w-4" /> Copy
                        </Button>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2"><MousePointerClick /><span>Total Clicks</span></div>
                        <p className="text-3xl font-bold">{affiliateData.referrals}</p>
                    </div>
                     <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2"><Users /><span>Conversions</span></div>
                        <p className="text-3xl font-bold">{affiliateData.conversions}</p>
                    </div>
                     <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2"><DollarSign /><span>Total Earnings</span></div>
                        <p className="text-3xl font-bold">${(affiliateData.earnings || 0).toFixed(2)}</p>
                    </div>
                </div>
                 <div className="text-center pt-4 border-t">
                    <div className="mb-4">
                        <p className="text-2xl font-bold">${availableForPayout.toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground">Available for Payout</p>
                    </div>
                    <Button onClick={handlePayoutRequest} disabled={availableForPayout <= 0 || isRequesting}>
                        {isRequesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                        Request Payout
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
