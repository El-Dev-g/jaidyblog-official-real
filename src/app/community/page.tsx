
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PublicPage } from '@/components/blog/public-page';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Book, Save, Loader2, Sparkles, CheckCircle, XCircle, PlusCircle, ThumbsUp, MessageSquare, Repeat } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { analyzeWriting, AnalyzeWritingOutput } from '@/ai/flows/analyze-writing';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { formatDistanceToNow } from 'date-fns';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { CommentsSection } from '@/components/blog/comments-section';
import type { Post, User } from '@/lib/types';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useSubscription } from '@/hooks/use-subscription';
import Link from 'next/link';


const articleSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  content: z.string().min(50, "Content must be at least 50 characters."),
});

type ArticleFormValues = z.infer<typeof articleSchema>;

interface CommunityPost extends Post {
    commentsData: any[];
    reshareOf?: CommunityPost;
    reshareComment?: string;
}

const initialCommunityPosts: CommunityPost[] = [
    { id: 'comm-post-1', author: { id: 'user-2', name: 'Elena Rodriguez', avatar: 'avatar2', email: 'elena@example.com', roles: [] }, title: 'The Future of Remote Work: A Hybrid Approach', publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 2), slug: 'remote-work-future', content: 'Exploring the new normal of work environments.', category: 'Productivity', status: 'Published', imageUrl: 'post6', imageHint: 'home office', tags: [], comments: 3, likes: 12, seo: { title: '', metaDescription: '' }, commentsData: [] },
    { id: 'comm-post-2', author: { id: 'user-3', name: 'Ben Carter', avatar: 'avatar3', email: 'ben@example.com', roles: [] }, title: 'Unlocking Creativity with Morning Walks', publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 22), slug: 'unlocking-creativity', content: 'How a simple routine can spark innovation.', category: 'Lifestyle', status: 'Published', imageUrl: 'post2', imageHint: 'mountain landscape', tags: [], comments: 8, likes: 25, seo: { title: '', metaDescription: '' }, commentsData: [] },
    { id: 'comm-post-3', author: { id: 'user-1', name: 'Jane Doe', avatar: 'avatar1', email: 'jane@example.com', roles: [] }, title: 'A Guide to Sustainable Urban Gardening', publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), slug: 'urban-gardening-guide', content: 'Grow your own food, even in the city.', category: 'DIY', status: 'Published', imageUrl: 'post8', imageHint: 'healthy food', tags: [], comments: 5, likes: 18, seo: { title: '', metaDescription: '' }, commentsData: [] },
];


function WritingPad({ onSave }: { onSave: (data: ArticleFormValues) => void }) {
  const { toast } = useToast();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeWritingOutput | null>(null);
  const [isAnalysisDialogOpen, setIsAnalysisDialogOpen] = useState(false);
  
  const form = useForm<ArticleFormValues>({
    resolver: zodResolver(articleSchema),
    defaultValues: { title: '', content: '' },
  });

  const content = form.watch('content');

  const handleAnalyze = async () => {
    if (!content || content.length < 50) {
      toast({
        variant: 'destructive',
        title: 'Content too short',
        description: 'Please write at least 50 characters to get an analysis.',
      });
      return;
    }
    
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const result = await analyzeWriting({ content });
      setAnalysisResult(result);
      setIsAnalysisDialogOpen(true);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Something went wrong while analyzing your text. Please try again.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSave)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                        <Input {...field} placeholder="Your brilliant article title" />
                    </FormControl>
                    <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                 <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                        <Textarea 
                          placeholder="Start writing your story here..."
                          className="min-h-[300px] text-base leading-relaxed focus-visible:ring-primary/20"
                          {...field}
                        />
                    </FormControl>
                     <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2">
               <Button type="button" variant="outline" onClick={handleAnalyze} disabled={isAnalyzing}>
                  {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                  Analyze Writing
              </Button>
              <Button type="submit">
                  <Save className="mr-2 h-4 w-4" />
                  Save as Draft
              </Button>
            </DialogFooter>
        </form>
      </Form>
      
       <Dialog open={isAnalysisDialogOpen} onOpenChange={setIsAnalysisDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Sparkles /> Writing Analysis</DialogTitle>
            <DialogDescription>
              Here are some AI-powered suggestions to improve your writing.
            </DialogDescription>
          </DialogHeader>
          {analysisResult ? (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-4">
              <div>
                <h3 className="font-semibold mb-2">Summary</h3>
                <p className="text-sm text-muted-foreground">{analysisResult.summary}</p>
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Readability Score</h3>
                <p className="text-sm text-muted-foreground">
                  Grade Level: <span className="font-bold text-primary">{analysisResult.readabilityScore.toFixed(1)}</span>
                </p>
              </div>
              <Separator />
               <div>
                <h3 className="font-semibold mb-2">Grammar Suggestions</h3>
                <ul className="space-y-2 text-sm">
                  {analysisResult.grammarSuggestions.length > 0 ? analysisResult.grammarSuggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-destructive mt-1 flex-shrink-0" />
                      <span className="text-muted-foreground">{suggestion}</span>
                    </li>
                  )) : <p className="text-sm text-muted-foreground">No grammar issues found!</p>}
                </ul>
              </div>
               <Separator />
              <div>
                <h3 className="font-semibold mb-2">Style Suggestions</h3>
                <ul className="space-y-2 text-sm">
                  {analysisResult.styleSuggestions.length > 0 ? analysisResult.styleSuggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2">
                       <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                       <span className="text-muted-foreground">{suggestion}</span>
                    </li>
                  )): <p className="text-sm text-muted-foreground">Looks good!</p>}
                </ul>
              </div>
            </div>
          ) : (
             <div className="flex items-center justify-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

const parseMentions = (text: string) => {
    const mentionRegex = /@(\w+(\s\w+)*)/g;
    const parts = text.split(mentionRegex);

    return parts.map((part, index) => {
        if (index % 3 === 1) {
            return (
                <a key={index} href="#" className="font-semibold bg-primary/10 text-primary px-1 rounded-sm">
                    @{part}
                </a>
            );
        }
        if (index % 3 === 2) {
            return null;
        }
        return part;
    }).filter(Boolean);
};

function PostCard({ post }: { post: CommunityPost }) {
    const avatarImage = post.author ? PlaceHolderImages.find(p => p.id === post.author?.avatar) : null;
    const authorName = post.author?.name || 'Unknown';

    return (
        <Card className="shadow-none border-none bg-transparent">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Avatar>
                        {avatarImage && <AvatarImage src={avatarImage.url} alt={authorName} data-ai-hint={avatarImage.hint} />}
                        <AvatarFallback>{authorName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{authorName}</p>
                        <p className="text-xs text-muted-foreground">
                            Posted {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'recently'}
                        </p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {post.reshareComment && (
                    <blockquote className="border-l-4 pl-4 italic text-muted-foreground mb-4">
                      "{parseMentions(post.reshareComment)}"
                    </blockquote>
                )}
                {post.reshareOf ? (
                    <div className="border p-4 rounded-lg bg-muted/20">
                         <PostCard post={post.reshareOf} />
                    </div>
                ) : (
                    <>
                        <h3 className="text-xl font-bold font-headline hover:text-primary cursor-pointer">{post.title}</h3>
                        <p className="text-muted-foreground mt-2 line-clamp-3">{post.content}</p>
                    </>
                )}
            </CardContent>
        </Card>
    );
}


export default function CommunityPage() {
    const { toast } = useToast();
    const { user, isAuthenticated } = useSubscription();
    const [isPadOpen, setIsPadOpen] = useState(false);
    const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(initialCommunityPosts);
    const [postToReshare, setPostToReshare] = useState<CommunityPost | null>(null);
    const [reshareComment, setReshareComment] = useState('');

    const handleSave = (data: ArticleFormValues) => {
        toast({
        title: 'Draft Saved (Demo)',
        description: `Your article "${data.title}" has been saved.`,
        });
        setIsPadOpen(false);
    };

    const handleLike = (postId: string) => {
        setCommunityPosts(posts => 
            posts.map(p => 
                p.id === postId ? { ...p, likes: p.likes + 1 } : p
            )
        );
    };
    
    const handleReshare = () => {
        if (!postToReshare || !user) return;
        
        const currentUser: User = {
          id: user.id,
          name: user.user_metadata.full_name || 'Community Member',
          avatar: user.user_metadata.avatar_url || 'avatar1',
          email: user.email!,
          roles: [],
        };

        const newSharedPost: CommunityPost = {
            id: `reshare-${Date.now()}`,
            author: currentUser,
            title: `Reshared: ${postToReshare.title}`,
            publishedAt: new Date(),
            slug: `reshare-${postToReshare.slug}-${Date.now()}`,
            content: '',
            category: postToReshare.category,
            status: 'Published',
            imageUrl: '',
            imageHint: '',
            tags: [],
            comments: 0,
            likes: 0,
            seo: { title: '', metaDescription: '' },
            commentsData: [],
            reshareOf: postToReshare.reshareOf || postToReshare,
            reshareComment: reshareComment,
        };

        setCommunityPosts(prev => [newSharedPost, ...prev]);
        setPostToReshare(null);
        setReshareComment('');
        toast({ title: "Post Reshared!", description: "You've shared this post to the community."});
    };

    return (
        <PublicPage title="Community Hub">
            <p className="text-center">
            A shared space for writers and creators. Discuss ideas, share drafts, and collaborate.
            </p>
            <div className="mt-12 text-right">
                 <Dialog open={isPadOpen} onOpenChange={setIsPadOpen}>
                    <DialogTrigger asChild>
                         <Button size="lg">
                            <PlusCircle className="mr-2"/> Start a New Post
                         </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl">
                        <DialogHeader>
                            <DialogTitle>Community Writing Pad</DialogTitle>
                             <DialogDescription>
                                {isAuthenticated ? 'Compose and analyze your next great article before sharing it.' : 'Please sign in to create a post.'}
                             </DialogDescription>
                        </DialogHeader>
                        {isAuthenticated ? <WritingPad onSave={handleSave} /> : (
                            <div className="py-12 text-center">
                                <p className="mb-4">You need to be logged in to create a post.</p>
                                <Button asChild><Link href="/login">Sign In</Link></Button>
                            </div>
                        )}
                    </DialogContent>
                 </Dialog>
            </div>
            <div className="mt-8 space-y-6">
                {communityPosts.map(post => {
                    const originalPost = post.reshareOf || post;
                    return (
                        <Card key={post.id}>
                            <CardContent className="pt-0">
                                <PostCard post={post} />
                            </CardContent>
                            <CardFooter>
                                <Collapsible className="w-full">
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                        <Button variant="ghost" size="sm" onClick={() => handleLike(post.id)}>
                                            <ThumbsUp className="mr-2 h-4 w-4" /> {post.likes} Likes
                                        </Button>
                                        <CollapsibleTrigger asChild>
                                            <Button variant="ghost" size="sm">
                                                <MessageSquare className="mr-2 h-4 w-4" /> {post.comments} Comments
                                            </Button>
                                        </CollapsibleTrigger>
                                        <Button variant="ghost" size="icon" onClick={() => setPostToReshare(post)}>
                                            <Repeat className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <CollapsibleContent className="mt-4">
                                       <CommentsSection post={originalPost} />
                                    </CollapsibleContent>
                                </Collapsible>
                            </CardFooter>
                        </Card>
                    )
                })}
            </div>
            
             <Dialog open={!!postToReshare} onOpenChange={(open) => { if (!open) setPostToReshare(null); }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reshare Post</DialogTitle>
                        <DialogDescription>{isAuthenticated ? 'Add your own thoughts to this post before sharing it with the community.' : 'Please sign in to reshare a post.'}</DialogDescription>
                    </DialogHeader>
                    {isAuthenticated ? (
                        <>
                            <div className="py-4 space-y-4">
                                <Textarea 
                                    placeholder="Add a comment... (optional)"
                                    value={reshareComment}
                                    onChange={(e) => setReshareComment(e.target.value)}
                                />
                                <div className="border p-4 rounded-lg bg-muted/30 max-h-60 overflow-y-auto">
                                    {postToReshare && <PostCard post={postToReshare.reshareOf || postToReshare} />}
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setPostToReshare(null)}>Cancel</Button>
                                <Button onClick={handleReshare}>Reshare</Button>
                            </DialogFooter>
                        </>
                    ) : (
                        <div className="py-8 text-center">
                            <p className="mb-4">You must be logged in to reshare a post.</p>
                            <Button asChild><Link href="/login">Sign In</Link></Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

        </PublicPage>
  );
}
