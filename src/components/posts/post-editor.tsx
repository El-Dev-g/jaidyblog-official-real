'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { 
  Calendar as CalendarIcon, 
  Loader2, 
  Sparkles, 
  Star, 
  Trash2, 
  Bold, 
  Italic, 
  Link as LinkIcon, 
  Code, 
  Quote, 
  Image as ImageIcon, 
  ArrowLeft,
  Eye,
  Settings2,
  Hash,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Minus,
  X,
  Upload,
  Wand2,
  Globe,
  Clock,
  FileText,
  Send,
  Save,
  Strikethrough,
  Video,
  Music
} from 'lucide-react';
import { format } from 'date-fns';
import slugify from 'slugify';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { generateBlogTitle } from '@/ai/flows/generate-blog-title';
import { generateBlogSummary } from '@/ai/flows/generate-blog-summary';
import { suggestKeywordsForSEO } from '@/ai/flows/suggest-keywords-for-seo';
import { generateImage } from '@/ai/flows/generate-image';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import type { Post, MediaAsset } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const postSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  slug: z.string().min(1, 'Slug is required.'),
  content: z.string().optional(),
  category: z.string().min(1, 'Please select a category.'),
  tags: z.string().optional(),
  featured: z.boolean().default(false),
  premium: z.boolean().default(false),
  featuredImage: z.object({
    url: z.string().optional(),
    alt: z.string().optional(),
    id: z.string().optional(),
  }).optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  publishDate: z.date().optional(),
  publishTime: z.string().optional(),
});

type PostFormValues = z.infer<typeof postSchema>;
type SaveStatus = 'unsaved' | 'saving' | 'saved';

interface PostEditorProps {
  post?: Post | null;
  onSave: (data: any, status: 'published' | 'draft' | 'scheduled') => void;
  onDelete?: () => void;
}

const categories = [
  { value: 'technology', label: 'Technology', icon: '💻' },
  { value: 'design', label: 'Design', icon: '🎨' },
  { value: 'productivity', label: 'Productivity', icon: '⚡' },
  { value: 'travel', label: 'Travel', icon: '✈️' },
  { value: 'lifestyle', label: 'Lifestyle', icon: '🌿' },
  { value: 'business', label: 'Business', icon: '📊' },
];

const toolbarButtons = [
  { icon: Bold, label: 'Bold', command: 'bold', shortcut: '⌘B' },
  { icon: Italic, label: 'Italic', command: 'italic', shortcut: '⌘I' },
  { icon: Strikethrough, label: 'Strikethrough', command: 'strikethrough' },
  { type: 'separator' },
  { icon: Heading1, label: 'Heading 1', command: 'h1' },
  { icon: Heading2, label: 'Heading 2', command: 'h2' },
  { type: 'separator' },
  { icon: List, label: 'Bullet List', command: 'ul' },
  { icon: ListOrdered, label: 'Numbered List', command: 'ol' },
  { icon: Quote, label: 'Quote', command: 'quote' },
  { type: 'separator' },
  { icon: LinkIcon, label: 'Link', command: 'link' },
  { icon: Code, label: 'Code', command: 'code' },
  { icon: ImageIcon, label: 'Image', command: 'image' },
  { icon: Video, label: 'Video', command: 'video' },
  { icon: Music, label: 'Audio', command: 'audio' },
  { icon: Minus, label: 'Divider', command: 'hr' },
];

export function PostEditor({ post, onSave, onDelete }: PostEditorProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isTitleLoading, setIsTitleLoading] = useState(false);
  const [isSeoLoading, setIsSeoLoading] = useState(false);
  const [isKeywordsLoading, setIsKeywordsLoading] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isMediaDialogOpen, setMediaDialogOpen] = useState(false);
  const [isPreviewOpen, setPreviewOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [aiImagePrompt, setAiImagePrompt] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mediaLibrary, setMediaLibrary] = useState<MediaAsset[]>([]);
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  const [embedUrl, setEmbedUrl] = useState('');
  const [mediaInsertType, setMediaInsertType] = useState<'featured' | 'inline'>('featured');
  const [inlineMediaType, setInlineMediaType] = useState<'image' | 'video' | 'audio'>('image');

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    async function fetchMedia() {
      setIsMediaLoading(true);
      try {
        const response = await fetch('/api/media');
        if (response.ok) {
          const data = await response.json();
          setMediaLibrary(data);
        }
      } catch (error) {
        console.error('Failed to fetch media library:', error);
      } finally {
        setIsMediaLoading(false);
      }
    }
    fetchMedia();
  }, []);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: '',
      slug: '',
      content: '',
      category: '',
      tags: '',
      featured: false,
      premium: false,
      featuredImage: { url: '', alt: '', id: '' },
      seoTitle: '',
      seoDescription: '',
      publishDate: undefined,
      publishTime: '10:00',
    },
  });

  useEffect(() => {
    if (post) {
      const isScheduled = post.status === 'Scheduled';
      const featuredImage = PlaceHolderImages.find(p => p.id === post.imageUrl);
      form.reset({
        title: post.title,
        slug: post.slug,
        content: post.content,
        category: post.category?.toLowerCase() || '',
        tags: Array.isArray(post.tags) ? post.tags.join(', ') : '',
        featured: post.featured || false,
        premium: post.premium || false,
        featuredImage: { 
          url: featuredImage?.url || post.featuredImageUrl || '', 
          alt: post.featuredImageAlt || post.seoTitle || '',
          id: post.imageUrl || ''
        },
        seoTitle: post.seoTitle || '',
        seoDescription: post.seoMetaDescription || '',
        publishDate: isScheduled && post.publishedAt ? new Date(post.publishedAt) : undefined,
        publishTime: isScheduled && post.publishedAt ? format(new Date(post.publishedAt), 'HH:mm') : '10:00',
      });
    }
  }, [post, form]);

  const content = form.watch('content') || '';
  
  useEffect(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    setWordCount(words);
    setCharCount(content.length);
  }, [content]);

  const updateSlug = useCallback((title: string) => {
    const slug = slugify(title, { lower: true, strict: true });
    form.setValue('slug', slug);
  }, [form]);

  const insertMediaIntoContent = useCallback((url: string, type: 'image' | 'video' | 'audio', alt?: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;

    let insertion = '';
    if (type === 'image') {
      insertion = `![${alt || 'image'}](${url})`;
    } else if (type === 'video') {
      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const videoId = url.includes('youtu.be') 
          ? url.split('/').pop()?.split('?')[0] 
          : new URLSearchParams(url.split('?')[1]).get('v');
        insertion = `\n{{youtube:${videoId}}}\n`;
      } else if (url.includes('vimeo.com')) {
        const videoId = url.split('/').pop()?.split('?')[0];
        insertion = `\n{{vimeo:${videoId}}}\n`;
      } else {
        insertion = `\n{{video:${url}}}\n`;
      }
    } else if (type === 'audio') {
      insertion = `\n{{audio:${url}}}\n`;
    }

    const newText = text.substring(0, start) + insertion + text.substring(end);
    form.setValue('content', newText);
    setSaveStatus('unsaved');

    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + insertion.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  }, [form]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    form.setValue('title', title);
    if (!post) {
      updateSlug(title);
    }
    setSaveStatus('unsaved');
  };

  const handleGenerateTitle = async () => {
    const currentContent = form.getValues('content');
    if (!currentContent || currentContent.length < 50) {
      toast({ variant: 'destructive', title: 'Need more content', description: 'Write at least 50 characters to generate a title.' });
      return;
    }
    setIsTitleLoading(true);
    try {
      const result = await generateBlogTitle({ content: currentContent });
      form.setValue('title', result.title);
      updateSlug(result.title);
      toast({ title: 'Title generated!' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not generate title.' });
    } finally {
      setIsTitleLoading(false);
    }
  };

  const handleGenerateSEO = async () => {
    const currentContent = form.getValues('content');
    const currentTitle = form.getValues('title');
    if (!currentContent || currentContent.length < 100) {
      toast({ variant: 'destructive', title: 'Need more content', description: 'Write at least 100 characters to generate SEO.' });
      return;
    }
    setIsSeoLoading(true);
    try {
      const result = await generateBlogSummary({ content: currentContent, title: currentTitle });
      form.setValue('seoTitle', result.seoTitle);
      form.setValue('seoDescription', result.summary);
      toast({ title: 'SEO content generated!' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not generate SEO content.' });
    } finally {
      setIsSeoLoading(false);
    }
  };

  const handleGenerateKeywords = async () => {
    const currentContent = form.getValues('content');
    if (!currentContent || currentContent.length < 100) {
      toast({ variant: 'destructive', title: 'Need more content', description: 'Write at least 100 characters to suggest keywords.' });
      return;
    }
    setIsKeywordsLoading(true);
    try {
      const result = await suggestKeywordsForSEO({ content: currentContent });
      form.setValue('tags', result.keywords.join(', '));
      toast({ title: 'Keywords suggested!' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not suggest keywords.' });
    } finally {
      setIsKeywordsLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!aiImagePrompt) {
      toast({ variant: 'destructive', title: 'Enter a prompt', description: 'Describe the image you want to generate.' });
      return;
    }
    setIsGeneratingImage(true);
    try {
      const result = await generateImage({ prompt: aiImagePrompt });
      form.setValue('featuredImage', { url: result.imageUrl, alt: aiImagePrompt, id: '' });
      setMediaDialogOpen(false);
      toast({ title: 'Image generated!' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not generate image.' });
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const insertMarkdown = (command: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);

    let insertion = '';
    let cursorOffset = 0;

    switch (command) {
      case 'bold':
        insertion = `**${selectedText || 'bold text'}**`;
        cursorOffset = selectedText ? 0 : -2;
        break;
      case 'italic':
        insertion = `*${selectedText || 'italic text'}*`;
        cursorOffset = selectedText ? 0 : -1;
        break;
      case 'strikethrough':
        insertion = `~~${selectedText || 'strikethrough'}~~`;
        cursorOffset = selectedText ? 0 : -2;
        break;
      case 'h1':
        insertion = `# ${selectedText || 'Heading 1'}`;
        break;
      case 'h2':
        insertion = `## ${selectedText || 'Heading 2'}`;
        break;
      case 'ul':
        insertion = `- ${selectedText || 'List item'}`;
        break;
      case 'ol':
        insertion = `1. ${selectedText || 'List item'}`;
        break;
      case 'quote':
        insertion = `> ${selectedText || 'Quote'}`;
        break;
      case 'link':
        insertion = `[${selectedText || 'link text'}](url)`;
        cursorOffset = selectedText ? -1 : -5;
        break;
      case 'code':
        insertion = selectedText.includes('\n') 
          ? `\`\`\`\n${selectedText || 'code'}\n\`\`\`` 
          : `\`${selectedText || 'code'}\``;
        break;
      case 'image':
        setMediaInsertType('inline');
        setInlineMediaType('image');
        setMediaDialogOpen(true);
        return;
      case 'video':
        setMediaInsertType('inline');
        setInlineMediaType('video');
        setMediaDialogOpen(true);
        return;
      case 'audio':
        setMediaInsertType('inline');
        setInlineMediaType('audio');
        setMediaDialogOpen(true);
        return;
      case 'hr':
        insertion = '\n---\n';
        break;
    }

    const newText = text.substring(0, start) + insertion + text.substring(end);
    form.setValue('content', newText);
    setSaveStatus('unsaved');

    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + insertion.length + cursorOffset;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleSubmit = (status: 'published' | 'draft' | 'scheduled') => {
    const values = form.getValues();
    
    if (!values.title) {
      toast({ variant: 'destructive', title: 'Title required', description: 'Please enter a title for your post.' });
      return;
    }

    if (!values.category) {
      toast({ variant: 'destructive', title: 'Category required', description: 'Please select a category.' });
      return;
    }

    const postData = {
      title: values.title,
      slug: values.slug,
      content: values.content,
      category: categories.find(c => c.value === values.category)?.label || values.category,
      tags: values.tags,
      featured: values.featured,
      premium: values.premium,
      imageUrl: values.featuredImage?.id,
      featuredImageUrl: values.featuredImage?.url,
      featuredImageAlt: values.featuredImage?.alt,
      seoTitle: values.seoTitle,
      seoMetaDescription: values.seoDescription,
      publishedAt: status === 'scheduled' && values.publishDate 
        ? new Date(`${format(values.publishDate, 'yyyy-MM-dd')}T${values.publishTime || '10:00'}:00`).toISOString()
        : status === 'published' ? new Date().toISOString() : null,
    };

    onSave(postData, status);
  };

  const featuredImageUrl = form.watch('featuredImage.url');
  const selectedCategory = form.watch('category');

  const SidebarContent = () => (
    <div className="space-y-6 p-4">
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Settings2 className="h-4 w-4" />
          Post Settings
        </h3>

        <div className="space-y-4">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        <span className="flex items-center gap-2">
                          <span>{cat.icon}</span>
                          <span>{cat.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tags</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="react, nextjs, tutorial" />
                </FormControl>
                <FormDescription>Comma-separated tags</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-3">
            <FormField
              control={form.control}
              name="featured"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel className="flex items-center gap-2">
                      <Star className="h-4 w-4" />
                      Featured
                    </FormLabel>
                    <FormDescription className="text-xs">Show on homepage</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <ImageIcon className="h-4 w-4" />
          Featured Image
        </h3>
        
        {featuredImageUrl ? (
          <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
            <Image src={featuredImageUrl} alt="Featured" fill className="object-cover" />
            <Button 
              variant="destructive" 
              size="icon" 
              className="absolute top-2 right-2 h-6 w-6"
              onClick={() => form.setValue('featuredImage', { url: '', alt: '', id: '' })}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <Button variant="outline" className="w-full h-24 border-dashed" onClick={() => { setMediaInsertType('featured'); setMediaDialogOpen(true); }}>
            <div className="flex flex-col items-center gap-2">
              <Upload className="h-6 w-6 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Add featured image</span>
            </div>
          </Button>
        )}
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Globe className="h-4 w-4" />
            SEO
          </h3>
          <Button variant="ghost" size="sm" onClick={handleGenerateSEO} disabled={isSeoLoading}>
            {isSeoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          </Button>
        </div>

        <div className="space-y-4">
          <FormField
            control={form.control}
            name="seoTitle"
            render={({ field }) => (
              <FormItem>
                <FormLabel>SEO Title</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="SEO optimized title" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="seoDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Meta Description</FormLabel>
                <FormControl>
                  <Textarea {...field} placeholder="Brief description for search engines" className="resize-none h-20" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Schedule
        </h3>

        <div className="space-y-4">
          <FormField
            control={form.control}
            name="publishDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Publish Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, 'PPP') : 'Pick a date'}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus disabled={(date) => date < new Date()} />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="publishTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Time</FormLabel>
                <FormControl>
                  <Input {...field} type="time" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.watch('publishDate') && (
            <Button className="w-full" onClick={() => handleSubmit('scheduled')}>
              <Clock className="h-4 w-4 mr-2" />
              Schedule Post
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <TooltipProvider>
      <FormProvider {...form}>
        <div className="min-h-screen bg-background flex flex-col">
          <div className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
            <div className="flex items-center justify-between h-14 px-3 sm:px-4 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Button variant="ghost" size="icon" onClick={() => router.push('/admin/posts')} className="shrink-0">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground min-w-0">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">{post ? 'Edit Post' : 'New Post'}</span>
                  {saveStatus === 'unsaved' && (
                    <Badge variant="outline" className="text-xs shrink-0">Unsaved</Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-2">
                <div className="hidden lg:flex items-center gap-2 text-xs text-muted-foreground mr-2">
                  <span>{wordCount} words</span>
                  <span>·</span>
                  <span>~{Math.ceil(wordCount / 200)} min</span>
                </div>

                <Button variant="ghost" size="sm" onClick={() => setPreviewOpen(true)} className="hidden sm:flex">
                  <Eye className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Preview</span>
                </Button>

                <Button variant="outline" size="sm" onClick={() => handleSubmit('draft')}>
                  <Save className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Draft</span>
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm">
                      <Send className="h-4 w-4 sm:mr-2" />
                      <span className="hidden sm:inline">Publish</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleSubmit('published')}>
                      <Globe className="h-4 w-4 mr-2" />
                      Publish Now
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsSidebarOpen(true)}>
                      <Clock className="h-4 w-4 mr-2" />
                      Schedule for Later
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="lg:hidden">
                      <Settings2 className="h-4 w-4" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0 overflow-y-auto">
                    <SheetHeader className="p-4 border-b">
                      <SheetTitle>Post Settings</SheetTitle>
                    </SheetHeader>
                    <SidebarContent />
                  </SheetContent>
                </Sheet>

                {post && onDelete && (
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive shrink-0" onClick={() => setDeleteDialogOpen(true)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-3xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="relative">
                              <Input
                                {...field}
                                onChange={handleTitleChange}
                                placeholder="Post title..."
                                className="text-2xl sm:text-4xl font-bold border-none shadow-none focus-visible:ring-0 px-0 h-auto py-2 placeholder:text-muted-foreground/40 font-headline"
                              />
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="icon" 
                                    className="absolute right-0 top-1/2 -translate-y-1/2"
                                    onClick={handleGenerateTitle}
                                    disabled={isTitleLoading}
                                  >
                                    {isTitleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Generate title with AI</TooltipContent>
                              </Tooltip>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Hash className="h-3 w-3" />
                        <span className="truncate max-w-[150px] sm:max-w-none">{form.watch('slug') || 'slug-will-appear-here'}</span>
                      </span>
                      {selectedCategory && (
                        <Badge variant="secondary" className="text-xs">
                          {categories.find(c => c.value === selectedCategory)?.icon} {categories.find(c => c.value === selectedCategory)?.label}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {featuredImageUrl && (
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted group">
                      <Image src={featuredImageUrl} alt="Featured" fill className="object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setMediaDialogOpen(true)}>
                          Change
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => form.setValue('featuredImage', { url: '', alt: '', id: '' })}>
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="sticky top-14 z-40 bg-background py-2 -mx-3 sm:-mx-4 px-3 sm:px-4 border-b">
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide">
                      {toolbarButtons.map((btn, idx) => {
                        if (btn.type === 'separator') {
                          return <Separator key={idx} orientation="vertical" className="h-6 mx-1 hidden sm:block" />;
                        }
                        const Icon = btn.icon!;
                        return (
                          <Tooltip key={idx}>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 shrink-0"
                                onClick={() => insertMarkdown(btn.command!)}
                              >
                                <Icon className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              {btn.label}
                              {btn.shortcut && <span className="ml-2 text-muted-foreground">{btn.shortcut}</span>}
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                      
                      <div className="ml-auto flex items-center gap-1 shrink-0">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button type="button" variant="ghost" size="sm" onClick={handleGenerateKeywords} disabled={isKeywordsLoading}>
                              {isKeywordsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                              <span className="hidden sm:inline ml-2">AI Tags</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Generate tags with AI</TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            {...field}
                            ref={textareaRef}
                            placeholder="Start writing your post... (Markdown supported)"
                            className="min-h-[400px] sm:min-h-[500px] border-none shadow-none focus-visible:ring-0 px-0 resize-none text-base leading-relaxed placeholder:text-muted-foreground/40"
                            onChange={(e) => {
                              field.onChange(e);
                              setSaveStatus('unsaved');
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="hidden lg:block w-80 border-l bg-background overflow-y-auto">
              <ScrollArea className="h-full">
                <SidebarContent />
              </ScrollArea>
            </div>
          </div>

          <Dialog open={isMediaDialogOpen} onOpenChange={(open) => {
            setMediaDialogOpen(open);
            if (!open) {
              setMediaInsertType('featured');
              setInlineMediaType('image');
            }
          }}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{mediaInsertType === 'inline' ? `Insert ${inlineMediaType.charAt(0).toUpperCase() + inlineMediaType.slice(1)}` : 'Add Featured Media'}</DialogTitle>
                  <DialogDescription>
                    {mediaInsertType === 'inline' 
                      ? `Choose ${inlineMediaType} from your library or embed an external URL`
                      : 'Choose from your media library, placeholders, embed a link, or generate with AI'}
                  </DialogDescription>
                </DialogHeader>
                
                <Tabs defaultValue="library" className="w-full">
                  <TabsList className={cn("grid w-full", mediaInsertType === 'inline' ? "grid-cols-2" : "grid-cols-4")}>
                    <TabsTrigger value="library">My Media</TabsTrigger>
                    {mediaInsertType === 'featured' && <TabsTrigger value="placeholders">Placeholders</TabsTrigger>}
                    <TabsTrigger value="embed">Embed URL</TabsTrigger>
                    {mediaInsertType === 'featured' && <TabsTrigger value="ai">AI Generate</TabsTrigger>}
                  </TabsList>
                  
                  <TabsContent value="library" className="mt-4">
                    {isMediaLoading ? (
                      <div className="flex items-center justify-center h-[300px]">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                      </div>
                    ) : mediaLibrary.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-[300px] text-center">
                        <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No media uploaded yet.</p>
                        <p className="text-sm text-muted-foreground">Upload files in the Media Library first.</p>
                      </div>
                    ) : (
                      <ScrollArea className="h-[300px] sm:h-[400px]">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {mediaLibrary
                            .filter(media => mediaInsertType === 'featured' || media.type === inlineMediaType)
                            .map(media => (
                            <button
                              key={media.id}
                              type="button"
                              className={cn(
                                "relative aspect-video rounded-lg overflow-hidden ring-2 ring-transparent transition-all hover:ring-primary/50 bg-muted",
                                form.watch('featuredImage.url') === media.url && mediaInsertType === 'featured' && "ring-primary"
                              )}
                              onClick={() => {
                                if (mediaInsertType === 'inline') {
                                  insertMediaIntoContent(media.url, media.type as 'image' | 'video' | 'audio', media.description);
                                } else {
                                  form.setValue('featuredImage', { url: media.url, alt: media.description || '', id: media.id });
                                }
                                setMediaDialogOpen(false);
                              }}
                            >
                              {media.type === 'image' ? (
                                <Image src={media.url} alt={media.description || ''} fill className="object-cover" />
                              ) : media.type === 'video' ? (
                                <div className="flex flex-col items-center justify-center h-full">
                                  <Video className="h-8 w-8 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground mt-1">Video</span>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center justify-center h-full">
                                  <Music className="h-8 w-8 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground mt-1">Audio</span>
                                </div>
                              )}
                              <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1">
                                <p className="text-xs text-white truncate">{media.description}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </TabsContent>

                  <TabsContent value="placeholders" className="mt-4">
                    <ScrollArea className="h-[300px] sm:h-[400px]">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {PlaceHolderImages.map(img => (
                          <button
                            key={img.id}
                            type="button"
                            className={cn(
                              "relative aspect-video rounded-lg overflow-hidden ring-2 ring-transparent transition-all hover:ring-primary/50",
                              form.watch('featuredImage.id') === img.id && "ring-primary"
                            )}
                            onClick={() => {
                              form.setValue('featuredImage', { url: img.url, alt: img.hint, id: img.id });
                              setMediaDialogOpen(false);
                            }}
                          >
                            <Image src={img.url} alt={img.hint} fill className="object-cover" />
                          </button>
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="embed" className="mt-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>
                          {mediaInsertType === 'inline' && inlineMediaType === 'audio' 
                            ? 'Audio URL (MP3, WAV, etc.)' 
                            : mediaInsertType === 'inline' && inlineMediaType === 'video'
                            ? 'Video URL (YouTube, Vimeo, or direct URL)'
                            : 'Image/Video/Audio URL'}
                        </Label>
                        <Input
                          placeholder={
                            mediaInsertType === 'inline' && inlineMediaType === 'audio'
                              ? 'https://example.com/audio.mp3'
                              : mediaInsertType === 'inline' && inlineMediaType === 'video'
                              ? 'https://youtube.com/watch?v=... or https://vimeo.com/...'
                              : 'https://example.com/image.jpg or YouTube/Vimeo URL'
                          }
                          value={embedUrl}
                          onChange={(e) => setEmbedUrl(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                          {mediaInsertType === 'inline' && inlineMediaType === 'audio'
                            ? 'Paste a direct link to an audio file (MP3, WAV, OGG)'
                            : mediaInsertType === 'inline' && inlineMediaType === 'video'
                            ? 'Paste a YouTube, Vimeo, or direct video link'
                            : 'Paste a direct image URL, YouTube, Vimeo, or audio link'}
                        </p>
                      </div>
                      {embedUrl && (
                        <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                          {embedUrl.includes('youtube.com') || embedUrl.includes('youtu.be') ? (
                            <iframe
                              src={`https://www.youtube.com/embed/${embedUrl.includes('youtu.be') ? embedUrl.split('/').pop()?.split('?')[0] : new URLSearchParams(embedUrl.split('?')[1]).get('v')}`}
                              className="w-full h-full"
                              allowFullScreen
                            />
                          ) : embedUrl.includes('vimeo.com') ? (
                            <iframe
                              src={`https://player.vimeo.com/video/${embedUrl.split('/').pop()?.split('?')[0]}`}
                              className="w-full h-full"
                              allowFullScreen
                            />
                          ) : embedUrl.match(/\.(mp3|wav|ogg|m4a|aac)$/i) ? (
                            <div className="flex flex-col items-center justify-center h-full gap-4">
                              <Music className="h-12 w-12 text-muted-foreground" />
                              <audio src={embedUrl} controls className="w-full max-w-md" />
                            </div>
                          ) : embedUrl.match(/\.(mp4|webm|mov)$/i) ? (
                            <video src={embedUrl} controls className="w-full h-full object-contain" />
                          ) : (
                            <Image src={embedUrl} alt="Preview" fill className="object-cover" unoptimized />
                          )}
                        </div>
                      )}
                      <Button 
                        onClick={() => {
                          if (embedUrl) {
                            if (mediaInsertType === 'inline') {
                              insertMediaIntoContent(embedUrl, inlineMediaType, 'Embedded media');
                            } else {
                              form.setValue('featuredImage', { url: embedUrl, alt: 'Embedded media', id: '' });
                            }
                            setMediaDialogOpen(false);
                            setEmbedUrl('');
                          }
                        }} 
                        disabled={!embedUrl} 
                        className="w-full"
                      >
                        {mediaInsertType === 'inline' ? `Insert ${inlineMediaType}` : 'Use This Media'}
                      </Button>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="ai" className="mt-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Describe your image</Label>
                        <Textarea
                          placeholder="A minimalist illustration of a developer working on a laptop with coffee..."
                          value={aiImagePrompt}
                          onChange={(e) => setAiImagePrompt(e.target.value)}
                          className="h-24"
                        />
                      </div>
                      <Button onClick={handleGenerateImage} disabled={isGeneratingImage || !aiImagePrompt} className="w-full">
                        {isGeneratingImage ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Wand2 className="h-4 w-4 mr-2" />
                            Generate Image
                          </>
                        )}
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>

          <Dialog open={isPreviewOpen} onOpenChange={setPreviewOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Preview</DialogTitle>
              </DialogHeader>
              <div className="prose prose-neutral dark:prose-invert max-w-none">
                {featuredImageUrl && (
                  <div className="relative aspect-video rounded-lg overflow-hidden mb-6">
                    <Image src={featuredImageUrl} alt="Featured" fill className="object-cover" />
                  </div>
                )}
                <h1>{form.watch('title') || 'Untitled'}</h1>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                  {selectedCategory && <Badge variant="secondary">{categories.find(c => c.value === selectedCategory)?.label}</Badge>}
                  <span>{wordCount} words</span>
                  <span>·</span>
                  <span>~{Math.ceil(wordCount / 200)} min read</span>
                </div>
                <div className="whitespace-pre-wrap">{form.watch('content')}</div>
              </div>
            </DialogContent>
          </Dialog>

          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this post?</AlertDialogTitle>
                <AlertDialogDescription>This action cannot be undone. The post will be permanently deleted.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={onDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </FormProvider>
    </TooltipProvider>
  );
}
