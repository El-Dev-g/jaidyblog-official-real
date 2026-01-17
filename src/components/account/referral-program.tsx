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
import { Loader2 } from 'lucide-react';
import type { User } from '@/lib/types';
import { useSubscription } from '@/hooks/use-subscription';
import slugify from 'slugify';

interface ReferralStats {
  referred: number;
  signups: number;
  rewards: number;
}

export function ReferralProgram() {
    const { toast } = useToast();
    const { user, isLoading: isUserLoading } = useSubscription();
    const [isLoading, setIsLoading] = useState(true);
    const [referralStats, setReferralStats] = useState<ReferralStats>({ referred: 0, signups: 0, rewards: 0 });
    const [profile, setProfile] = useState<User | null>(null);

    useEffect(() => {
        async function fetchData() {
            if (!isUserLoading && user) {
                try {
                    const profileRes = await fetch(`/api/users/${user.id}`);
                    if (profileRes.ok) {
                        const profileData = await profileRes.json();
                        setProfile(profileData);
                    }

                    const affiliateRes = await fetch('/api/affiliates/me');
                    if (affiliateRes.ok) {
                        const affiliateData = await affiliateRes.json();
                        setReferralStats({ 
                            referred: affiliateData.referrals || 0, 
                            signups: affiliateData.conversions || 0, 
                            rewards: affiliateData.earnings || 0 
                        });
                    } else {
                        setReferralStats({ referred: 0, signups: 0, rewards: 0 });
                    }
                } catch (error) {
                     toast({ variant: 'destructive', title: 'Error', description: 'Could not load referral data.' });
                } finally {
                    setIsLoading(false);
                }
            } else if (!isUserLoading && !user) {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [toast, user, isUserLoading]);
    
    const blogUrl = 'jaidyblog.com';
    const referralLink = profile ? `https://${blogUrl}/subscribe?ref=${slugify(profile.name, { lower: true, strict: true })}` : '';
    
    const copyToClipboard = () => {
        if (!referralLink) return;
        navigator.clipboard.writeText(referralLink);
        toast({
            title: "Copied to clipboard!",
        });
    }
    
    if (isLoading || isUserLoading) {
        return <Card><CardContent className="p-6 flex items-center justify-center min-h-[200px]"><Loader2 className="animate-spin h-8 w-8 text-primary" /></CardContent></Card>
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Referral Program</CardTitle>
                <CardDescription>Share Jaidyblog and earn rewards!</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h4 className="font-medium mb-2">Your Personal Referral Link</h4>
                    <div className="flex gap-2">
                        <Input value={referralLink} readOnly />
                        <Button onClick={copyToClipboard} disabled={!referralLink}>Copy Link</Button>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Friends Referred</p>
                        <p className="text-2xl font-bold">{referralStats.referred}</p>
                    </div>
                     <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Successful Sign-ups</p>
                        <p className="text-2xl font-bold">{referralStats.signups}</p>
                    </div>
                     <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Your Rewards</p>
                        <p className="text-2xl font-bold">${referralStats.rewards}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
