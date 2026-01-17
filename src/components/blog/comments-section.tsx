
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { MessageSquare, Heart, Loader2 } from 'lucide-react';
import type { Post } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Comment, type CommentWithReplies } from './comment';
import { Card, CardContent } from '@/components/ui/card';
import { useSubscription } from '@/hooks/use-subscription';
import Link from 'next/link';

const commentSchema = z.object({
  comment: z.string().min(1, 'Comment cannot be empty.'),
});

type CommentFormValues = z.infer<typeof commentSchema>;

export function CommentsSection({ post }: { post: Post }) {
    const { toast } = useToast();
    const { isAuthenticated, isLoading: isSubscriptionLoading } = useSubscription();
    const [likes, setLikes] = useState(post.likes ?? 0);
    const [hasLiked, setHasLiked] = useState(false);
    const [comments, setComments] = useState<CommentWithReplies[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchComments() {
            try {
                const response = await fetch('/api/comments');
                if (!response.ok) throw new Error('Failed to fetch comments');
                const data = await response.json();
                
                // Nest replies (simple nesting for demo)
                const commentsWithReplies: CommentWithReplies[] = data
                    .filter((c: any) => !c.parent_id)
                    .map((c: any) => ({
                        ...c,
                        replies: data.filter((r: any) => r.parent_id === c.id)
                    }));

                setComments(commentsWithReplies);
            } catch (error) {
                console.error("Failed to load comments", error);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Could not load comments.',
                });
            } finally {
                setIsLoading(false);
            }
        }
        fetchComments();
    }, [toast]);


    const form = useForm<CommentFormValues>({
        resolver: zodResolver(commentSchema),
        defaultValues: { comment: '' },
    });

    const handleLike = () => {
        setHasLiked(!hasLiked);
        setLikes(prev => hasLiked ? prev - 1 : prev + 1);
    };
    
    const onSubmit = (data: CommentFormValues) => {
        const newComment: CommentWithReplies = {
            id: Date.now(),
            author: 'Guest User',
            text: data.comment,
            avatar: 'avatar1',
            date: 'Just now',
            likes: 0,
            replies: [],
        };
        setComments([newComment, ...comments]);
        form.reset();
        toast({
            title: 'Comment Submitted!',
            description: 'Your comment is awaiting moderation.',
        });
    };
    
    const handleAddReply = (parentId: number, replyText: string) => {
        const newReply: CommentWithReplies = {
            id: Date.now(),
            author: 'Guest User',
            text: replyText,
            avatar: 'avatar2',
            date: 'Just now',
            likes: 0,
            replies: [],
        };

        const addReplyToComment = (comments: CommentWithReplies[]): CommentWithReplies[] => {
            return comments.map(comment => {
                if (comment.id === parentId) {
                    return { ...comment, replies: [newReply, ...comment.replies] };
                }
                if (comment.replies.length > 0) {
                    return { ...comment, replies: addReplyToComment(comment.replies) };
                }
                return comment;
            });
        };

        setComments(addReplyToComment);
         toast({
            title: 'Reply Submitted!',
            description: 'Your reply is awaiting moderation.',
        });
    };

    const isLoadingState = isLoading || isSubscriptionLoading;

    // Show comment form if the post is free OR if the user is authenticated.
    const canComment = !post.premium || isAuthenticated;

    const renderCommentForm = () => {
      if (isLoadingState) {
        return (
          <div className="flex items-center justify-center h-24">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        );
      }
      if (canComment) {
        return (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="comment"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Join the discussion..."
                        rows={4}
                        {...field}
                        className="bg-background"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end">
                <Button type="submit">Post Comment</Button>
              </div>
            </form>
          </Form>
        );
      }
      // If user can't comment (premium post and not authenticated)
      return (
        <div className="text-center text-muted-foreground py-4">
          <p>This is a premium post.</p>
          <Button asChild variant="link" className="text-base">
            <Link href="/login">Log in or Subscribe to comment</Link>
          </Button>
        </div>
      );
    };

    return (
        <div className="mt-12 pt-8 border-t">
            <div className="flex justify-between items-center mb-8">
                 <h3 className="text-2xl font-bold font-headline flex items-center gap-3">
                    <MessageSquare className="h-7 w-7" />
                    <span>{comments.length} Comments</span>
                 </h3>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={handleLike} className={cn('rounded-full', hasLiked && 'text-red-500 border-red-500')}>
                        <Heart className={cn('mr-2 h-4 w-4', hasLiked && 'fill-current')} />
                        Like
                    </Button>
                    <div className="text-sm font-medium text-muted-foreground min-w-[4ch] text-left">
                        {likes.toLocaleString()}
                    </div>
                </div>
            </div>
            
            <Card className="mb-12 bg-muted/20 border-none shadow-none">
                <CardContent className="p-6">
                    {renderCommentForm()}
                </CardContent>
            </Card>

            <div className="space-y-8">
                {isLoading ? (
                    <div className="flex justify-center p-8">
                        <Loader2 className="h-8 w-8 animate-spin text-primary"/>
                    </div>
                ) : comments.map((comment) => (
                    <Comment key={comment.id} comment={comment} onAddReply={handleAddReply} />
                ))}
            </div>
        </div>
    );
}
