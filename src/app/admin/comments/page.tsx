
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Check, Trash2, ShieldX, XCircle, Loader2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Comment, CommentStatus } from '@/lib/types';


function CommentItem({ comment, onStatusChange, onDelete }: { comment: Comment; onStatusChange: (id: number, status: CommentStatus) => void; onDelete: (id: number) => void; }) {
  const avatarImage = PlaceHolderImages.find(img => img.id === comment.avatar);
  
  const getBadgeVariant = (status: CommentStatus) => {
    switch (status) {
      case 'Approved':
        return 'secondary';
      case 'Spam':
      case 'Rejected':
        return 'destructive';
      case 'Pending':
      default:
        return 'outline';
    }
  };

  return (
    <div className="flex items-start gap-4 p-4 border rounded-lg">
      <Avatar>
        <AvatarImage src={avatarImage?.url} alt={comment.author} data-ai-hint={avatarImage?.hint} />
        <AvatarFallback>{comment.author.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-semibold">{comment.author}</span>
            <span className="text-sm text-muted-foreground"> commented on </span>
            <span className="font-medium text-primary">"{comment.post}"</span>
          </div>
          <Badge variant={getBadgeVariant(comment.status)}>
            {comment.status}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{comment.text}</p>
        <div className="flex gap-2 pt-2">
          {comment.status !== 'Approved' && (
            <Button size="sm" variant="outline" onClick={() => onStatusChange(comment.id, 'Approved')}>
              <Check className="mr-2 h-4 w-4" />Approve
            </Button>
          )}
          {comment.status !== 'Rejected' && (
            <Button size="sm" variant="outline" onClick={() => onStatusChange(comment.id, 'Rejected')}>
              <XCircle className="mr-2 h-4 w-4" />Reject
            </Button>
          )}
          {comment.status !== 'Spam' && (
            <Button size="sm" variant="outline" onClick={() => onStatusChange(comment.id, 'Spam')}>
              <ShieldX className="mr-2 h-4 w-4" />Spam
            </Button>
          )}
          <Button size="sm" variant="destructive" onClick={() => onDelete(comment.id)}>
            <Trash2 className="mr-2 h-4 w-4" />Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function CommentsPage() {
  const { toast } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchComments() {
      try {
        const response = await fetch('/api/comments');
        if (!response.ok) throw new Error('Failed to fetch comments');
        const data = await response.json();
        setComments(data);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load comments.' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchComments();
  }, [toast]);

  const handleStatusChange = async (id: number, status: CommentStatus) => {
    try {
      const response = await fetch(`/api/comments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Failed to update comment');
      const updatedComment = await response.json();
      setComments(prev => prev.map(c => c.id === id ? updatedComment : c));
      toast({ title: `Comment marked as ${status}` });
    } catch (error) {
       toast({ variant: 'destructive', title: 'Error', description: 'Could not update comment status.' });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/comments/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete comment');
      setComments(prev => prev.filter(c => c.id !== id));
      toast({
        variant: 'destructive',
        title: 'Comment Deleted',
        description: 'The comment has been permanently removed.',
      });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not delete comment.' });
    }
  };

  const filteredComments = (status: CommentStatus) => comments.filter(c => c.status === status);
  
  const renderTabContent = (status: CommentStatus) => {
    if (isLoading) {
      return <div className="text-center p-8"><Loader2 className="animate-spin h-8 w-8 text-primary mx-auto" /></div>;
    }
    const commentsForTab = filteredComments(status);
    const emptyMessages: Record<Exclude<CommentStatus, 'Pending'>, string> = {
      Approved: "No approved comments yet.",
      Spam: "Spam folder is empty.",
      Rejected: "No rejected comments."
    };
    return (
       <div className="mt-4 space-y-4">
        {commentsForTab.length > 0 ? (
          commentsForTab.map(comment => (
            <CommentItem key={comment.id} comment={comment} onStatusChange={handleStatusChange} onDelete={handleDelete} />
          ))
        ) : (
          <div className="text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
            <h3 className="text-lg font-semibold">{emptyMessages[status as Exclude<CommentStatus, 'Pending'>]}</h3>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comments & Moderation</CardTitle>
        <CardDescription>
          Review and moderate AI-classified comments on your posts.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="approved">
          <TabsList>
            <TabsTrigger value="approved">
              Approved <Badge variant="secondary" className="ml-2">{filteredComments('Approved').length}</Badge>
            </TabsTrigger>
             <TabsTrigger value="rejected">
              Rejected <Badge variant="destructive" className="ml-2">{filteredComments('Rejected').length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="spam">
              Spam <Badge variant="destructive" className="ml-2">{filteredComments('Spam').length}</Badge>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="approved">{renderTabContent('Approved')}</TabsContent>
          <TabsContent value="rejected">{renderTabContent('Rejected')}</TabsContent>
          <TabsContent value="spam">{renderTabContent('Spam')}</TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
