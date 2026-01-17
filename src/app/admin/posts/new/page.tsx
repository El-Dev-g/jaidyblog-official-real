

'use client';
import { useRouter } from 'next/navigation';
import { PostEditor } from '@/components/posts/post-editor';
import { useToast } from '@/hooks/use-toast';

export default function NewPostPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleSave = async (data: any, status: 'published' | 'draft' | 'scheduled') => {
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, status }),
      });
      if (!response.ok) throw new Error('Failed to create post');
      const newPost = await response.json();
      toast({
        title: `Post "${newPost.title}" created!`,
        description: `Your new post has been saved as ${status}.`,
      });
      if (status !== 'draft') {
        router.push('/admin/posts');
      } else {
        // Redirect to the edit page for the newly created draft
        router.push(`/admin/posts/${newPost.id}/edit`);
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not create the post.',
      });
    }
  };

  return (
    <PostEditor 
      onSave={handleSave}
    />
  );
}
