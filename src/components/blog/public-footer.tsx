
'use client';

import Link from 'next/link';
import { AppLogo } from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { Facebook, Twitter, Linkedin, Instagram, Youtube, Globe, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

type SocialLink = {
  platform: string;
  url: string;
};

const platformIcons: Record<string, { icon: React.ElementType; color: string }> = {
  twitter: { icon: Twitter, color: 'hover:text-sky-500' },
  facebook: { icon: Facebook, color: 'hover:text-blue-600' },
  linkedin: { icon: Linkedin, color: 'hover:text-blue-700' },
  instagram: { icon: Instagram, color: 'hover:text-pink-500' },
  youtube: { icon: Youtube, color: 'hover:text-red-600' },
};

export function PublicFooter() {
    const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const footerLinks = [
        { href: '/about', label: 'About' },
        { href: '/contact', label: 'Contact' },
        { href: '/community', label: 'Community' },
        { href: '/privacy', label: 'Privacy Policy' },
        { href: '/terms', label: 'Terms of Service' },
        { href: '/affiliate-program', label: 'Affiliate Program' },
        { href: '/contribute', label: 'Write for Us' },
    ];

    const defaultSocialLinks = [
        { platform: 'Twitter', url: 'https://twitter.com' },
        { platform: 'Facebook', url: 'https://facebook.com' },
        { platform: 'LinkedIn', url: 'https://linkedin.com' },
    ];

    useEffect(() => {
        async function fetchSocialLinks() {
            try {
                const response = await fetch('/api/static-pages');
                if (response.ok) {
                    const data = await response.json();
                    setSocialLinks(data.socialLinks?.length > 0 ? data.socialLinks : defaultSocialLinks);
                } else {
                    setSocialLinks(defaultSocialLinks);
                }
            } catch {
                setSocialLinks(defaultSocialLinks);
            } finally {
                setIsLoading(false);
            }
        }
        fetchSocialLinks();
    }, []);

    const getSocialIcon = (platform: string) => {
        const normalizedPlatform = platform.toLowerCase();
        return platformIcons[normalizedPlatform] || { icon: Globe, color: 'hover:text-primary' };
    };

    return (
         <footer className="bg-card border-t mt-12">
            <div className="w-full max-w-7xl mx-auto px-4 lg:px-6 py-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2">
                        <AppLogo className="w-6 h-6 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          &copy; {new Date().getFullYear()}{' '}
                          Jaidyblog. All rights reserved.
                        </span>
                    </div>
                    <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        {footerLinks.map(link => (
                            <Link key={link.href} href={link.href} className="hover:text-primary transition-colors">
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                    <div className="flex gap-2">
                        {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        ) : (
                            socialLinks.map(social => {
                                const { icon: Icon, color } = getSocialIcon(social.platform);
                                return (
                                    <Button key={social.platform} variant="ghost" size="icon" asChild>
                                        <a href={social.url} target="_blank" rel="noopener noreferrer">
                                            <Icon className={`h-5 w-5 text-muted-foreground transition-colors ${color}`} />
                                            <span className="sr-only">{social.platform}</span>
                                        </a>
                                    </Button>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
      </footer>
    )
}
