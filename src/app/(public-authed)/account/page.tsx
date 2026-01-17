'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Loader2, Settings, List, BarChart, Gift, Archive, LineChart as LineChartIcon, Star, LogOut, Link as LinkIcon, Handshake, BadgeCheck } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

import { PremiumHub } from '@/components/account/premium-hub';
import { ReadingList } from '@/components/account/reading-list';
import { AccountSettings } from '@/components/account/account-settings';
import { PostTracking } from '@/components/account/post-tracking';
import { ReferralProgram } from '@/components/account/referral-program';
import { NewsletterArchive } from '@/components/account/newsletter-archive';
import { EngagementAnalytics } from '@/components/account/engagement-analytics';
import { LinkInBioEditor } from '@/components/account/link-in-bio-editor';
import { AffiliateDashboard } from '@/components/account/affiliate-dashboard';
import Link from 'next/link';
import { useSubscription } from '@/hooks/use-subscription';
import { useLinkInBio } from '@/contexts/link-in-bio-context';
import slugify from 'slugify';
import type { User } from '@/lib/types';
import { format } from 'date-fns';

export default function AccountPage() {
    const { isAuthenticated, isLoading, logout } = useSubscription();
    const { data: linkInBioData, setData: setLinkInBioData } = useLinkInBio();
    const [user, setUser] = useState<(User & { subscription?: any }) | null>(null);
    const [userLoading, setUserLoading] = useState(true);
    const [userError, setUserError] = useState<string | null>(null);
    const router = useRouter();
    
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
             router.push('/login');
        }
    }, [isAuthenticated, isLoading, router]);

    useEffect(() => {
        async function fetchUser() {
            setUserLoading(true);
            setUserError(null);
            try {
              const res = await fetch('/api/users/me');
              if (!res.ok) {
                if (res.status === 401) {
                  router.push('/login');
                  return;
                }
                let errorMessage = 'Failed to fetch user';
                try {
                  const errorData = await res.json();
                  errorMessage = errorData.error || errorMessage;
                } catch {
                  // Response body was empty or not JSON
                }
                setUserError(errorMessage);
                setUserLoading(false);
                return;
              }
              const currentUser = await res.json();
              setUser(currentUser);
              
              if (linkInBioData.name === 'Alex Johnson' || linkInBioData.name === '') {
                setLinkInBioData(prev => ({
                    ...prev,
                    name: currentUser.name,
                    avatarUrl: PlaceHolderImages.find(p => p.id === currentUser.avatar)?.url || prev.avatarUrl,
                }));
              }
            } catch (error) {
              console.error('Failed to fetch user:', error);
              setUserError('Failed to fetch user data');
            } finally {
              setUserLoading(false);
            }
        }
        
        if (!isLoading && isAuthenticated) {
          fetchUser();
        }
    }, [isAuthenticated, isLoading, linkInBioData.name, setLinkInBioData, router]);
    
    const accountTabs = [
        { value: "premium-hub", label: "Premium Hub", icon: Star },
        { value: "reading-list", label: "Reading List", icon: List },
        { value: "link-in-bio", label: "Link In Bio", icon: LinkIcon },
        { value: "affiliate", label: "Affiliate", icon: Handshake },
        { value: "settings", label: "Settings", icon: Settings },
        { value: "tracking", label: "Tracking", icon: BarChart },
        { value: "referrals", label: "Referrals", icon: Gift },
        { value: "archive", label: "Archive", icon: Archive },
        { value: "analytics", label: "My Analytics", icon: LineChartIcon },
    ];
    
    if (isLoading || !isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (userError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <p className="text-destructive">{userError}</p>
                <Button onClick={() => window.location.reload()}>Try Again</Button>
            </div>
        );
    }

    if (userLoading || !user) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const publicProfileUrl = `/${slugify(linkInBioData.name || user.name, { lower: true, strict: true })}`;
    const avatarImage = user.avatar_url || PlaceHolderImages.find(p => p.id === user.avatar)?.url;
    const subscription = user.subscription;
    const isPremium = subscription && (subscription.status === 'active' || subscription.status === 'Active' || subscription.status === 'cancelling' || subscription.status === 'Cancelling');

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row items-start gap-8">
                <Avatar className="h-24 w-24">
                    {avatarImage && <AvatarImage src={avatarImage} alt={user.name} />}
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-grow">
                    <h1 className="text-4xl font-bold font-headline flex items-center gap-2">
                      Welcome back, {user.name.split(' ')[0]}!
                      {isPremium && <BadgeCheck className="h-8 w-8 text-blue-500 fill-blue-500/20" />}
                    </h1>
                    <p className="text-muted-foreground mt-2">{user.email}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                        {isPremium ? (
                          <p className="text-sm text-muted-foreground">
                            Premium member since {format(new Date(subscription.created_at), 'MMM yyyy')}
                          </p>
                        ) : (
                          <>
                            <Badge variant="outline" className="px-3 py-1">Free Member</Badge>
                            <Button variant="link" asChild className="p-0 h-auto text-sm">
                              <Link href="/subscribe">Upgrade to Premium</Link>
                            </Button>
                          </>
                        )}
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <Button variant="outline" asChild className="w-full sm:w-auto">
                        <Link href={publicProfileUrl} target="_blank">
                            <LinkIcon className="mr-2 h-4 w-4" />
                            View Public Page
                        </Link>
                    </Button>
                    <Button onClick={() => router.push('/account/billing')} className="w-full sm:w-auto">Manage Billing</Button>
                </div>
            </div>
            
            <Tabs defaultValue="premium-hub" className="w-full">
                 <ScrollArea className="w-full whitespace-nowrap">
                    <div className="flex pb-4">
                        <TabsList className="h-auto p-1 bg-muted/50 border rounded-lg">
                            {accountTabs.map(tab => (
                                <TabsTrigger key={tab.value} value={tab.value} className="h-auto py-2 px-4 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                                    <tab.icon className="mr-2 h-4 w-4"/>
                                    {tab.label}
                                </TabsTrigger>
                            ))}
                             <div className="w-[1px] h-6 bg-border mx-2 self-center" />
                             <TabsTrigger value="logout" className="h-auto py-2 px-4 hover:text-destructive" onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4 text-destructive" />
                                <span className="text-destructive">Log Out</span>
                            </TabsTrigger>
                        </TabsList>
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>

                <TabsContent value="premium-hub" className="mt-6">
                    <PremiumHub />
                </TabsContent>
                <TabsContent value="reading-list" className="mt-6">
                    <ReadingList />
                </TabsContent>
                 <TabsContent value="link-in-bio" className="mt-6">
                    <LinkInBioEditor />
                </TabsContent>
                <TabsContent value="affiliate" className="mt-6">
                    <AffiliateDashboard />
                </TabsContent>
                <TabsContent value="settings" className="mt-6">
                    <AccountSettings user={user} onUserUpdate={(updatedUser) => setUser({ ...user, ...updatedUser })}/>
                </TabsContent>
                 <TabsContent value="tracking" className="mt-6">
                    <PostTracking />
                </TabsContent>
                 <TabsContent value="referrals" className="mt-6">
                    <ReferralProgram />
                </TabsContent>
                <TabsContent value="archive" className="mt-6">
                    <NewsletterArchive />
                </TabsContent>
                <TabsContent value="analytics" className="mt-6">
                    <EngagementAnalytics />
                </TabsContent>
            </Tabs>
        </div>
    );
}

