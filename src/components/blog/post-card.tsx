
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { ArrowUpRight, Crown } from 'lucide-react';

import type { Post } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface PostCardProps {
  post: Post;
  isFeatured?: boolean;
  isPremiumUser?: boolean;
  isPaywalled?: boolean;
}

export function PostCard({ post, isFeatured = false, isPremiumUser = false, isPaywalled = false }: PostCardProps) {
  const placeholderImage = PlaceHolderImages.find(p => p.id === post.imageUrl);
  const featuredImageUrl = post.featuredImage?.url;
  const imageUrl = featuredImageUrl || placeholderImage?.url;
  const imageAlt = post.featuredImage?.alt || post.title;
  const authorPlaceholder = post.author ? PlaceHolderImages.find(p => p.id === post.author?.avatar) : null;
  const authorImageUrl = post.author?.avatar_url || authorPlaceholder?.url;
  const authorName = post.author?.name || 'Unknown';

  return (
    <Card className={cn(
        "overflow-hidden group flex flex-col h-full",
        isFeatured && "md:col-span-full lg:col-span-3"
    )}>
        <Link href={`/blog/${post.slug}`} className={cn("block")}>
            <div className={cn(
                "aspect-video relative bg-muted", 
                isFeatured ? "aspect-[16/9] md:aspect-[2/1] lg:aspect-[16/9]" : "aspect-video"
             )}>
                {imageUrl && (
                    <Image 
                        src={imageUrl}
                        alt={imageAlt}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                        data-ai-hint={post.imageHint}
                        sizes={isFeatured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"}
                        unoptimized={featuredImageUrl?.startsWith('http')}
                    />
                )}
            </div>
        </Link>
        <div className={cn("flex flex-col flex-grow")}>
            <CardHeader className="flex-grow">
                 <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Badge variant="outline">{post.category}</Badge>
                        {isPaywalled && !isPremiumUser && (
                          <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                            <Crown className="h-3 w-3 mr-1" />
                            Premium
                          </Badge>
                        )}
                </div>
                <h2 className={cn("font-headline font-bold leading-tight", isFeatured ? "text-3xl lg:text-4xl" : "text-2xl")}>
                        <Link href={`/blog/${post.slug}`} className="hover:text-primary transition-colors">{post.title}</Link>
                </h2>
                <p className={cn("mt-4 text-muted-foreground", isFeatured ? "line-clamp-2 text-lg" : "line-clamp-3")}>
                    {post.content}
                </p>
            </CardHeader>
            <CardContent>
                <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                            {authorImageUrl && <AvatarImage src={authorImageUrl} alt={authorName} />}
                            <AvatarFallback>{authorName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{authorName}</p>
                            <p className="text-sm text-muted-foreground">{post.publishedAt ? format(new Date(post.publishedAt), 'MMMM dd, yyyy') : 'No date'}</p>
                        </div>
                    </div>
                    <Link href={`/blog/${post.slug}`} className="flex items-center text-sm font-semibold text-primary">
                        Read More <ArrowUpRight className="h-4 w-4 ml-1" />
                    </Link>
                </div>
            </CardContent>
        </div>
    </Card>
  )
}
