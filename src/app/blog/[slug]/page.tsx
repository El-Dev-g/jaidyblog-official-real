
'use client';

import React, { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PublicFooter } from '@/components/blog/public-footer';
import { PublicHeader } from '@/components/blog/public-header';
import { Lock, Twitter, Facebook, Linkedin, Link2 as LinkIcon } from 'lucide-react';
import { CommentsSection } from '@/components/blog/comments-section';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { AdPlaceholder } from '@/components/blog/ad-placeholder';
import { AffiliateBanner } from '@/components/blog/affiliate-banner';
import { AIFeaturesToolbar } from '@/components/blog/ai-features-toolbar';
import { renderContentWithMedia } from '@/components/blog/media-renderer';
import type { Post } from '@/lib/types';
import { useSubscription } from '@/hooks/use-subscription';
import { ExpandableBanner } from '@/components/expandable-banner';

type PaywallSettings = {
  enabled: boolean;
  premiumArticles: string[];
};


function Paywall() {
  return (
    <div className="relative mt-12">
        <div className="absolute bottom-0 w-full h-48 bg-gradient-to-t from-background to-transparent"></div>
        <div className="text-center p-12 bg-secondary/50 rounded-lg max-w-2xl mx-auto relative z-10 border">
            <Lock className="mx-auto h-12 w-12 text-primary mb-4" />
            <h3 className="text-3xl font-bold font-headline mb-2">Unlock This Article</h3>
            <p className="text-muted-foreground mb-6">
                This is premium content. Subscribe to get full access and support our work.
            </p>
            <Button asChild size="lg">
                <Link href="/subscribe">Subscribe Now</Link>
            </Button>
        </div>
    </div>
  );
}


export default function PostPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { toast } = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const { isAuthenticated, isLoading: isSubscriptionLoading, isPremium } = useSubscription();
  const [isPostLoading, setIsPostLoading] = useState(true);
  const [currentUrl, setCurrentUrl] = useState('');
  const [paywallSettings, setPaywallSettings] = useState<PaywallSettings>({ enabled: false, premiumArticles: [] });

  useEffect(() => {
    async function fetchData() {
        if (!slug) return;
        
        try {
            setCurrentUrl(window.location.href);
            const [postsResponse, settingsResponse] = await Promise.all([
              fetch(`/api/posts`),
              fetch('/api/settings'),
            ]);
            
            if (!postsResponse.ok) {
              throw new Error('Failed to fetch posts');
            }
            const allPosts: Post[] = await postsResponse.json();
            const currentPost = allPosts.find((p: Post) => p.slug === slug);
            
            if (currentPost) {
                setPost(currentPost);
            } else {
                notFound();
            }

            if (settingsResponse.ok) {
              const settings = await settingsResponse.json();
              if (settings.paywall) {
                setPaywallSettings(settings.paywall);
              }
            }

        } catch (error) {
            console.error("Failed to fetch post", error);
            notFound();
        } finally {
            setIsPostLoading(false);
        }
    }
    fetchData();
  }, [slug]);

  const isLoading = isPostLoading || isSubscriptionLoading;

  if (isLoading || !post) {
    return (
      <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (post.status !== 'Published') {
    notFound();
  }
  
  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    toast({
      title: 'Link Copied!',
      description: 'The post URL has been copied to your clipboard.',
    });
  };

const placeholderImage = PlaceHolderImages.find(p => p.id === post.imageUrl);
    const featuredImageUrl = post.featuredImage?.url;
    const postImageUrl = featuredImageUrl || placeholderImage?.url;
    const postImageAlt = post.featuredImage?.alt || post.title;
    const authorPlaceholder = post.author ? PlaceHolderImages.find(p => p.id === post.author.avatar) : null;
    const authorImageUrl = post.author?.avatar_url || authorPlaceholder?.url;

    const isPaywalled = paywallSettings.enabled && paywallSettings.premiumArticles.includes(post.id);
    const showPaywall = isPaywalled && !isPremium;
    const showAds = !isAuthenticated;
    
    const contentElements = renderContentWithMedia(post.content);
    
    const contentToShow = showAds 
      ? (showPaywall ? [contentElements[0]] : contentElements).flatMap((el, i) => {
          const elements: React.ReactNode[] = [<React.Fragment key={`el-${i}`}>{el}</React.Fragment>];
          if (i === 0 || i === 3 || i === 6) {
            elements.push(<AdPlaceholder key={`ad-${i}`} />);
          }
          return elements;
        })
      : contentElements;

    return (
    <div className="bg-background text-foreground">
      <ExpandableBanner />
      <PublicHeader />
      <main className="w-full py-12">
        <div className="px-4 lg:px-6">
        <article className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
                <div className="flex justify-center gap-2">
                    <Badge variant="outline">{post.category}</Badge>
                    {isPaywalled && <Badge>Premium</Badge>}
                </div>
                <h1 className="text-4xl md:text-6xl font-bold font-headline mt-4">{post.title}</h1>
                <div className="mt-6 flex items-center justify-center gap-4 text-muted-foreground">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                            {authorImageUrl && <AvatarImage src={authorImageUrl} alt={post.author?.name || 'Author'} />}
                            <AvatarFallback>{post.author?.name?.charAt(0) || 'A'}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold text-foreground">{post.author?.name || 'Anonymous'}</p>
                            <p className="text-sm">{post.author?.role || 'Contributor'}</p>
                        </div>
                    </div>
                    <span>&bull;</span>
                    <time dateTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : ''}>
                        {post.publishedAt ? format(new Date(post.publishedAt), 'MMMM dd, yyyy') : 'No date'}
                    </time>
                </div>
            </div>
            
             <div className="my-8 flex flex-col items-center gap-4">
              <Separator />
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">Share post:</span>
                <Button variant="outline" size="icon" asChild>
                  <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(post.title)}`} target="_blank" rel="noopener noreferrer">
                    <Twitter className="h-4 w-4 hover:text-sky-500" />
                  </a>
                </Button>
                <Button variant="outline" size="icon" asChild>
                   <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`} target="_blank" rel="noopener noreferrer">
                    <Facebook className="h-4 w-4 hover:text-blue-600" />
                  </a>
                </Button>
                <Button variant="outline" size="icon" asChild>
                   <a href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(currentUrl)}&title=${encodeURIComponent(post.title)}`} target="_blank" rel="noopener noreferrer">
                    <Linkedin className="h-4 w-4 hover:text-blue-700" />
                  </a>
                </Button>
                <Button variant="outline" size="icon" onClick={handleCopyLink}>
                  <LinkIcon className="h-4 w-4" />
                </Button>
              </div>
              <Separator />
            </div>

{postImageUrl && (
                  <div className="aspect-video relative rounded-lg overflow-hidden my-8">
                      <Image
                          src={postImageUrl}
                          alt={postImageAlt}
                          fill
                          className="object-cover"
                          priority
                          data-ai-hint={post.imageHint}
                          unoptimized={featuredImageUrl?.startsWith('http')}
                      />
                  </div>
              )}
            
            <div className="prose dark:prose-invert prose-lg max-w-none mx-auto mt-8">
              {contentToShow}
            </div>

            {paywallSettings.enabled && !showPaywall && (
                <div className="my-8">
                  <AIFeaturesToolbar 
                    postTitle={post.title}
                    postContent={post.content}
                    postCategory={post.category}
                    isPremium={isPremium}
                  />
                </div>
              )}
              
              {showPaywall ? <Paywall /> : <CommentsSection post={post} />}
            
            <div className="mt-12">
              <AffiliateBanner />
            </div>
        </article>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
