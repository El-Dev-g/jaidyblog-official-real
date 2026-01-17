'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingBag, Loader2, ExternalLink, Star, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { AffiliateLink } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export function AffiliateBanner() {
    const { toast } = useToast();
    const [affiliateLinks, setAffiliateLinks] = useState<AffiliateLink[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchLinks() {
            try {
                const response = await fetch('/api/affiliate-links');
                if (!response.ok) throw new Error('Failed to fetch links');
                const data = await response.json();
                setAffiliateLinks(data);
            } catch (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'Could not load affiliate links.' });
            } finally {
                setIsLoading(false);
            }
        }
        fetchLinks();
    }, [toast]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin h-8 w-8 text-primary" />
            </div>
        );
    }

    if (affiliateLinks.length === 0) return null;

    return (
        <section className="w-full py-8 mt-8">
            <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg">
                    <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h3 className="text-xl font-bold font-headline">Recommended Products</h3>
                    <p className="text-sm text-muted-foreground">Products we love and think you will too</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {affiliateLinks.slice(0, 6).map((link, index) => (
                    <AffiliateProductCard key={link.id} link={link} featured={index === 0} />
                ))}
            </div>
        </section>
    );
}

function AffiliateProductCard({ link, featured }: { link: AffiliateLink; featured?: boolean }) {
    const [imageError, setImageError] = useState(false);
    
    const placeholderImages = [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1491553895911-0055uj8d?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&h=400&fit=crop',
    ];
    
    const getPlaceholderImage = (id: string) => {
        const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return placeholderImages[hash % placeholderImages.length];
    };
    
    const imageUrl = link.image_url && !imageError ? link.image_url : getPlaceholderImage(link.id);
    
    return (
        <Link href={link.url} target="_blank" rel="noopener noreferrer sponsored" className="group block">
            <Card className={`overflow-hidden h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-2 ${featured ? 'border-primary/50 bg-gradient-to-br from-primary/5 to-transparent' : 'hover:border-primary/30'}`}>
                <CardContent className="p-0">
                    <div className="relative aspect-[4/3] bg-muted overflow-hidden">
                        <Image
                            src={imageUrl}
                            alt={link.name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                            onError={() => setImageError(true)}
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        
                        {featured && (
                            <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground shadow-lg">
                                <Star className="h-3 w-3 mr-1 fill-current" />
                                Featured
                            </Badge>
                        )}
                        
                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                            <Button size="sm" className="shadow-lg gap-2">
                                <ShoppingBag className="h-4 w-4" />
                                View Product
                                <ExternalLink className="h-3 w-3" />
                            </Button>
                        </div>
                    </div>
                    
                    <div className="p-4 space-y-2">
                        <h4 className="font-semibold text-base line-clamp-2 group-hover:text-primary transition-colors">
                            {link.name}
                        </h4>
                        
                        {link.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                                {link.description}
                            </p>
                        )}
                        
                        <div className="flex items-center justify-between pt-2">
                            {link.price && (
                                <span className="text-lg font-bold text-primary">
                                    {link.price}
                                </span>
                            )}
                            
                            <div className="flex items-center gap-1 text-amber-500">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                                ))}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}

export function InlineAffiliateProduct({ link }: { link: AffiliateLink }) {
    const [imageError, setImageError] = useState(false);
    
    const placeholderImage = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop';
    const imageUrl = link.image_url && !imageError ? link.image_url : placeholderImage;
    
    return (
        <Link 
            href={link.url} 
            target="_blank" 
            rel="noopener noreferrer sponsored"
            className="group not-prose my-6 block"
        >
            <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-dashed border-muted-foreground/20 hover:border-primary/50 bg-muted/30 hover:bg-muted/50 transition-all duration-300">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-background">
                    <Image
                        src={imageUrl}
                        alt={link.name}
                        fill
                        className="object-cover"
                        onError={() => setImageError(true)}
                    />
                </div>
                
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className="text-xs">
                            <ShoppingBag className="h-3 w-3 mr-1" />
                            Affiliate
                        </Badge>
                    </div>
                    <h5 className="font-semibold truncate group-hover:text-primary transition-colors">
                        {link.name}
                    </h5>
                    {link.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                            {link.description}
                        </p>
                    )}
                </div>
                
                <div className="flex flex-col items-end gap-2">
                    {link.price && (
                        <span className="font-bold text-primary">{link.price}</span>
                    )}
                    <Button size="sm" variant="outline" className="gap-1 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        Shop
                        <ExternalLink className="h-3 w-3" />
                    </Button>
                </div>
            </div>
        </Link>
    );
}
