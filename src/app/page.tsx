
'use client';

import { AppLogo } from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { format } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PostCard } from '@/components/blog/post-card';
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Search, Loader2 } from 'lucide-react';
import { PublicFooter } from '@/components/blog/public-footer';
import { PublicHeader } from '@/components/blog/public-header';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious, PaginationEllipsis } from '@/components/ui/pagination';
import type { Post } from '@/lib/types';
import { useSubscription } from '@/hooks/use-subscription';
import { ExpandableBanner } from '@/components/expandable-banner';
import { cn } from '@/lib/utils';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { AdPlaceholder } from '@/components/blog/ad-placeholder';
import { Skeleton } from '@/components/ui/skeleton';

type PaywallSettings = {
  enabled: boolean;
  premiumArticles: string[];
};

export default function PublicBlogPage() {
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [paywallSettings, setPaywallSettings] = useState<PaywallSettings>({ enabled: false, premiumArticles: [] });
  
  const { isAuthenticated, isLoading: isSubscriptionLoading, isPremium } = useSubscription();
  const [isPostsLoading, setIsPostsLoading] = useState(true);

  const autoplayPlugin = useRef(Autoplay({ delay: 3000, stopOnInteraction: true }));
  const categoriesAutoplayPlugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));

  useEffect(() => {
    async function fetchData() {
        try {
            const [postsResponse, settingsResponse] = await Promise.all([
              fetch('/api/posts'),
              fetch('/api/settings'),
            ]);
            const data = await postsResponse.json();
            if (Array.isArray(data)) {
              setAllPosts(data);
            } else {
              setAllPosts([]);
            }
            
            if (settingsResponse.ok) {
              const settings = await settingsResponse.json();
              if (settings.paywall) {
                setPaywallSettings(settings.paywall);
              }
            }
        } catch (error) {
            console.error("Failed to fetch data", error);
            setAllPosts([]);
        } finally {
            setIsPostsLoading(false);
        }
    }
    fetchData();
  }, []);
  
  const filteredPosts = useMemo(() => {
    return allPosts.filter(post => {
      const isPublished = post.status === 'Published';
      const matchesCategory = !selectedCategory || post.category === selectedCategory;
      const matchesSearch = !searchTerm ||
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      return isPublished && matchesCategory && matchesSearch;
    });
  }, [allPosts, searchTerm, selectedCategory]);

  const postsPerPage = 4;
  
  const totalPages = useMemo(() => {
    return Math.ceil(filteredPosts.length / postsPerPage);
  }, [filteredPosts.length, postsPerPage]);

  const paginatedPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * postsPerPage;
    return filteredPosts.slice(startIndex, startIndex + postsPerPage);
  }, [filteredPosts, currentPage, postsPerPage]);
  
  const isLoading = isPostsLoading || isSubscriptionLoading;
  const showNoResults = !isPostsLoading && (searchTerm || selectedCategory) && filteredPosts.length === 0;

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const allCategories = useMemo(() => {
    const categories = new Set(allPosts.map(p => p.category));
    return ['All', ...Array.from(categories)];
  }, [allPosts]);

  const handleCategorySelect = (category: string | null) => {
    setSelectedCategory(category === 'All' ? null : category);
    setCurrentPage(1);
  };
  
  const renderPagination = () => {
    if (totalPages <= 1) return null;
    const pageNumbers = [];
    const maxPagesToShow = 5;
    let startPage, endPage;

    if (totalPages <= maxPagesToShow) {
        startPage = 1;
        endPage = totalPages;
    } else {
        const maxPagesBeforeCurrent = Math.floor(maxPagesToShow / 2);
        const maxPagesAfterCurrent = Math.ceil(maxPagesToShow / 2) - 1;
        if (currentPage <= maxPagesBeforeCurrent) {
            startPage = 1;
            endPage = maxPagesToShow;
        } else if (currentPage + maxPagesAfterCurrent >= totalPages) {
            startPage = totalPages - maxPagesToShow + 1;
            endPage = totalPages;
        } else {
            startPage = currentPage - maxPagesBeforeCurrent;
            endPage = currentPage + maxPagesAfterCurrent;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) { pageNumbers.push(i); }
    return (
        <Pagination>
            <PaginationContent>
                <PaginationItem><PaginationPrevious onClick={() => handlePageChange(currentPage - 1)} isActive={currentPage > 1} /></PaginationItem>
                {startPage > 1 && (<><PaginationItem><PaginationLink onClick={() => handlePageChange(1)}>1</PaginationLink></PaginationItem>{startPage > 2 && <PaginationItem><PaginationEllipsis /></PaginationItem>}</>)}
                {pageNumbers.map((num) => (<PaginationItem key={num}><PaginationLink onClick={() => handlePageChange(num)} isActive={currentPage === num}>{num}</PaginationLink></PaginationItem>))}
                {endPage < totalPages && (<><PaginationItem><PaginationEllipsis /></PaginationItem><PaginationItem><PaginationLink onClick={() => handlePageChange(totalPages)}>{totalPages}</PaginationLink></PaginationItem></>)}
                <PaginationItem><PaginationNext onClick={() => handlePageChange(currentPage + 1)} isActive={currentPage < totalPages}/></PaginationItem>
            </PaginationContent>
        </Pagination>
    );
  }

  const headlinePosts = useMemo(() => allPosts.filter(p => p.featured).slice(0, 5), [allPosts]);

  const showAds = !isAuthenticated;

  const contentWithAds = useMemo(() => {
    const items: React.ReactNode[] = [];
    paginatedPosts.forEach((post, index) => {
      const isPaywalled = paywallSettings.enabled && paywallSettings.premiumArticles.includes(post.id);
      items.push(<PostCard key={post.id} post={post} isPremiumUser={isPremium} isPaywalled={isPaywalled} />);
      if (showAds && index < 3) {
        items.push(
          <div key={`ad-${index}`}>
            <AdPlaceholder />
          </div>
        );
      }
    });
    return items;
  }, [paginatedPosts, showAds, isPremium, paywallSettings]);

  return (
    <>
        <ExpandableBanner />
        <PublicHeader />
        <main className="w-full">
            <section className="py-20 md:py-32 bg-card border-b">
                <div className="container mx-auto text-center px-4">
                    {isLoading ? (
                      <>
                        <Skeleton className="h-16 w-3/4 mx-auto" />
                        <Skeleton className="h-7 w-1/2 mx-auto mt-4" />
                      </>
                    ) : (
                      <>
                        <h1 className="text-4xl md:text-6xl font-bold font-headline">Breaking the story behind the headlines</h1>
                        <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">Welcome to Jaidyblog, your source for in-depth analysis and untold stories.</p>
                      </>
                    )}
                    <div className="mt-8 flex gap-4 justify-center">
                        <Button size="lg" asChild><Link href="/subscribe">Subscribe</Link></Button>
                    </div>
                </div>
            </section>
            
             <section className="py-12">
                <div className="container mx-auto px-4 lg:px-6">
                    <h2 className="text-3xl font-bold font-headline text-center mb-8">Top Headlines</h2>
                     <Carousel
                        opts={{ align: "start", loop: true, slidesToScroll: 'auto' }}
                        plugins={[autoplayPlugin.current]}
                        onMouseEnter={autoplayPlugin.current.stop}
                        onMouseLeave={autoplayPlugin.current.reset}
                        className="w-full"
                    >
                        <CarouselContent className="-ml-2">
                           {headlinePosts.map((post) => (
                                <CarouselItem key={post.id} className="pl-2 basis-auto">
                                     <Button asChild variant="outline">
                                        <Link href={`/blog/${post.slug}`}>
                                            {post.title}
                                        </Link>
                                    </Button>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                    </Carousel>
                </div>
            </section>



            <div className="container mx-auto px-4 lg:px-6 py-12">
                 <div className="mb-8 max-w-md mx-auto">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                        placeholder="Search articles..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        />
                    </div>
                </div>

                <div className="mb-8">
                     <h2 className="text-3xl font-bold font-headline text-center mb-8">Categories</h2>
                     <Carousel
                        opts={{ align: "start", loop: true, slidesToScroll: 'auto' }}
                        plugins={[categoriesAutoplayPlugin.current]}
                        onMouseEnter={categoriesAutoplayPlugin.current.stop}
                        onMouseLeave={categoriesAutoplayPlugin.current.reset}
                        className="w-full"
                    >
                        <CarouselContent className="-ml-2">
                            {allCategories.map(category => (
                                <CarouselItem key={category} className="pl-2 basis-auto">
                                    <Button
                                        variant={
                                            (selectedCategory === category || (category === 'All' && !selectedCategory))
                                                ? 'default'
                                                : 'outline'
                                        }
                                        onClick={() => handleCategorySelect(category)}
                                    >
                                        {category}
                                    </Button>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                    </Carousel>
                </div>


                {isPostsLoading ? (
                    <div className="flex items-center justify-center min-h-[400px]">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : showNoResults ? (
                    <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                        <h2 className="text-2xl font-bold font-headline mb-2 text-foreground">No Results Found</h2>
                        <p>Try a different search term or clear the filter.</p>
                    </div>
                 ) : (
                    <>
                    <section className="space-y-8">
                        {contentWithAds}
                    </section>
                    
                    {totalPages > 1 && (
                        <div className="mt-12">
                            {renderPagination()}
                        </div>
                    )}
                    </>
                 )}
            </div>
        </main>
        <PublicFooter />
    </>
  );
}
