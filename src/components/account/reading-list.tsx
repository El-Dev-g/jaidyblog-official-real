
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Link from 'next/link';
import { Link as LinkIcon, Loader2 } from 'lucide-react';
import type { Post } from '@/lib/types';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export function ReadingList() {
    const [readingList, setReadingList] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        async function fetchReadingList() {
            try {
                const res = await fetch('/api/posts');
                if (!res.ok) throw new Error('Failed to fetch posts');
                const allPosts: Post[] = await res.json();
                // Simulate a reading list by taking a slice of posts
                setReadingList(allPosts.filter(p => p.status === 'Published').slice(3, 7));
            } catch (error) {
                console.error("Failed to load reading list", error);
                 toast({ variant: 'destructive', title: 'Error', description: 'Could not load reading list.' });
            } finally {
                setIsLoading(false);
            }
        }
        fetchReadingList();
    }, [toast]);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>My Reading List</CardTitle>
                <CardDescription>Articles you've saved to read later.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 {isLoading ? (
                    <div className="flex items-center justify-center h-24">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                 ) : readingList.length > 0 ? (
                    readingList.map(post => (
                        <Link key={post.id} href={`/blog/${post.slug}`} className="group flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors">
                            <div>
                                <h4 className="font-semibold group-hover:text-primary">{post.title}</h4>
                                <p className="text-sm text-muted-foreground">{post.category}</p>
                            </div>
                            <LinkIcon className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                        </Link>
                    ))
                 ) : (
                    <p className="text-muted-foreground text-center py-8">Your reading list is empty.</p>
                 )}
            </CardContent>
        </Card>
    );
}
