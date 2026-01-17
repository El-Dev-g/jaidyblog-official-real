
'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Heart, MessageSquare } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import React from 'react';

export interface CommentWithReplies {
    id: number;
    author: string;
    text: string;
    avatar: string;
    date: string;
    likes: number;
    replies: CommentWithReplies[];
}

interface CommentProps {
  comment: CommentWithReplies;
  onAddReply: (parentId: number, replyText: string) => void;
  isReply?: boolean;
}

const parseMentions = (text: string) => {
    const mentionRegex = /@(\w+(\s\w+)*)/g;
    const parts = text.split(mentionRegex);

    return parts.map((part, index) => {
        // The regex captures the name without the '@' in the second group.
        // `parts` will look like: [ "Some text ", "Jane Doe", "Jane Doe", " and more text." ]
        // We only care about the odd-indexed items which are the captured names.
        if (index % 3 === 1) {
            return (
                <a key={index} href="#" className="font-semibold bg-primary/10 text-primary px-1 rounded-sm">
                    @{part}
                </a>
            );
        }
         // The second captured group is a duplicate, so we skip it.
        if (index % 3 === 2) {
            return null;
        }
        return part;
    }).filter(Boolean);
};

export function Comment({ comment, onAddReply, isReply = false }: CommentProps) {
    const [likes, setLikes] = useState(comment.likes);
    const [hasLiked, setHasLiked] = useState(false);
    const [isReplying, setIsReplying] = useState(false);
    const [replyText, setReplyText] = useState('');

    const handleLike = () => {
        setHasLiked(!hasLiked);
        setLikes(prev => hasLiked ? prev - 1 : prev + 1);
    };

    const handleSubmitReply = (e: React.FormEvent) => {
        e.preventDefault();
        if (replyText.trim()) {
            onAddReply(comment.id, replyText);
            setReplyText('');
            setIsReplying(false);
        }
    };

    const avatarImage = PlaceHolderImages.find(p => p.id === comment.avatar);

    return (
        <div className={cn("flex items-start gap-4", isReply && "ml-8 lg:ml-12")}>
            <Avatar className="h-10 w-10">
                {avatarImage && <AvatarImage src={avatarImage.url} alt={comment.author} data-ai-hint={avatarImage.hint}/>}
                <AvatarFallback>{comment.author.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <div className="bg-muted/50 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                        <p className="font-semibold">{comment.author}</p>
                        <p className="text-xs text-muted-foreground">{comment.date}</p>
                    </div>
                    <p className="text-foreground/80 mt-2 whitespace-pre-wrap">{parseMentions(comment.text)}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2 px-2">
                    <button onClick={handleLike} className={cn("flex items-center gap-1 hover:text-primary", hasLiked && "text-red-500")}>
                        <Heart className={cn("h-3 w-3", hasLiked && "fill-current")} />
                        <span>{likes > 0 ? likes : 'Like'}</span>
                    </button>
                    <button onClick={() => setIsReplying(!isReplying)} className="flex items-center gap-1 hover:text-primary">
                        <MessageSquare className="h-3 w-3" />
                        Reply
                    </button>
                </div>

                {isReplying && (
                    <form onSubmit={handleSubmitReply} className="mt-4 flex gap-4">
                        <Textarea 
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder={`Replying to ${comment.author}...`}
                            rows={2}
                            className="bg-background"
                        />
                        <div className="flex flex-col gap-2">
                            <Button type="submit" size="sm">Reply</Button>
                            <Button type="button" variant="ghost" size="sm" onClick={() => setIsReplying(false)}>Cancel</Button>
                        </div>
                    </form>
                )}
                
                <div className="space-y-6 mt-6">
                    {comment.replies.map(reply => (
                        <Comment key={reply.id} comment={reply} onAddReply={onAddReply} isReply />
                    ))}
                </div>
            </div>
        </div>
    );
}
