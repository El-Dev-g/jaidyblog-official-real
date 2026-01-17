
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AppLogo } from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { LogIn, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSubscription } from '@/hooks/use-subscription';
import { Skeleton } from '@/components/ui/skeleton';

export function PublicHeader() {
    const { isAuthenticated, isLoading: isSubscriptionLoading, logout } = useSubscription();
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    const isLoading = isSubscriptionLoading;

    const navLinks = [
        // { href: '/subscribe', label: 'Subscribe' },
    ];
    
    const getHeaderButton = () => {
        if (isLoading) {
            return <Skeleton className="h-10 w-24" />;
        }
        if (isAuthenticated) {
             if (pathname.startsWith('/account')) {
                return (
                    <Button variant="outline" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Log Out
                    </Button>
                );
             }
            return (
                 <Button asChild>
                    <Link href="/account">My Account</Link>
                </Button>
            );
        }
        
        // Not authenticated
        if (pathname === '/subscribe') {
            return (
                 <Button asChild>
                   <Link href="/login">
                        <LogIn className="mr-2 h-4 w-4"/>
                        Sign In
                   </Link>
                </Button>
            );
        }
        
        return (
            <Button asChild>
                <Link href="/subscribe">Subscribe</Link>
            </Button>
        );
    }

    return (
        <header className="sticky top-0 z-50 bg-background border-b">
            <div className={cn("w-full max-w-7xl mx-auto px-4 lg:px-6 h-20 flex items-center justify-between")}>
                <Link href="/" className="flex items-center gap-2">
                    <AppLogo className="w-8 h-8 text-primary" />
                    {isLoading ? (
                      <Skeleton className="h-7 w-28" />
                    ) : (
                      <span className="text-xl font-semibold font-headline">Jaidyblog</span>
                    )}
                </Link>

                <nav className="flex items-center gap-2 md:gap-4">
                     {getHeaderButton()}
                </nav>
            </div>
        </header>
    )
}
