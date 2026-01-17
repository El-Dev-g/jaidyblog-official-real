

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { useToast } from '@/hooks/use-toast';
import type { Post } from '@/lib/types';
import { PostEditor } from '@/components/posts/post-editor';
import { Loader2 } from 'lucide-react';

export default function EditPostPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    };
    
    async function fetchPost() {
      try {
        const response = await fetch(`/api/posts/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch post');
        }
        const postData = await response.json();
        setPost(postData);
      } catch (error) {
         toast({
          variant: 'destructive',
          title: 'Post not found',
          description: 'Could not find the post you are trying to edit.',
        });
        router.push('/admin/posts');
      } finally {
        setIsLoading(false);
      }
    }
    fetchPost();
  }, [id, router, toast]);
  
  const handleSave = async (data: any, status: 'published' | 'draft' | 'scheduled') => {
    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, status }),
      });
      if (!response.ok) throw new Error('Failed to save post');
      toast({
        title: `Post "${data.title}" updated!`,
        description: `The post has been saved as ${status}.`,
      });
      if (status !== 'draft') {
        router.push('/admin/posts');
      }
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save the post.',
      });
    }
  };

  const handleDelete = async () => {
    if (!post) return;
    try {
        const response = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete post');
        toast({
            variant: 'destructive',
            title: 'Post Deleted',
            description: `"${post?.title}" has been deleted.`,
        });
        router.push('/admin/posts');
    } catch(error) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not delete the post.',
        });
    }
  };
  
  if (isLoading) {
    return <div className="flex items-center justify-center p-6"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }

  if (!post) {
     return <div className="text-center p-6">Post not found.</div>;
  }

  return (
    <PostEditor 
      post={post}
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
}
