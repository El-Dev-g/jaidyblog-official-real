

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Mail, Send, Eye, Sparkles, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { generateNewsletterSubject } from '@/ai/flows/generate-newsletter-subject';
import { generateNewsletterContent } from '@/ai/flows/generate-newsletter-content';

const newsletterSchema = z.object({
  subject: z.string().min(5, 'Subject must be at least 5 characters.'),
  content: z.string().min(20, 'Content must be at least 20 characters.'),
});

type NewsletterFormValues = z.infer<typeof newsletterSchema>;

function AiGeneratorDialog({
  open,
  onOpenChange,
  onGenerate,
  title,
  description,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (prompt: string) => void;
  title: string;
  description: string;
  isLoading: boolean;
}) {
  const [prompt, setPrompt] = useState('');

  const handleGenerate = () => {
    if (prompt) {
      onGenerate(prompt);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Textarea
            placeholder="Enter a topic or a few keywords..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleGenerate} disabled={isLoading || !prompt}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function NewsletterPage() {
  const { toast } = useToast();
  const [isSubjectDialogOpen, setSubjectDialogOpen] = useState(false);
  const [isContentDialogOpen, setContentDialogOpen] = useState(false);
  const [isSubjectLoading, setSubjectLoading] = useState(false);
  const [isContentLoading, setContentLoading] = useState(false);

  const [isSendingTest, setIsSendingTest] = useState(false);

  const form = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: {
      subject: '',
      content: '',
    },
  });

  const subject = form.watch('subject');
  const content = form.watch('content');

  const onSubmit = async (data: NewsletterFormValues) => {
    try {
      const response = await fetch('/api/newsletters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to send newsletter');
      }

      toast({
        title: 'Newsletter Sent!',
        description: 'Your newsletter has been queued for delivery and saved.',
      });
      form.reset();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not send or save the newsletter.',
      });
    }
  };

  const sendTestEmail = async () => {
    const currentSubject = form.getValues('subject');
    const currentContent = form.getValues('content');
    
    if (!currentSubject || !currentContent) {
      toast({
        variant: 'destructive',
        title: 'Incomplete Newsletter',
        description: 'Please add a subject and content before sending a test email.',
      });
      return;
    }
    
    setIsSendingTest(true);
    try {
      const response = await fetch('/api/newsletters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          subject: `[TEST] ${currentSubject}`, 
          content: currentContent,
          isTest: true
        }),
      });
      
      if (!response.ok) throw new Error('Failed to send test email');
      
      toast({
        title: 'Test Email Sent',
        description: 'A test version of the newsletter has been sent to your admin email.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not send test email.',
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleGenerateSubject = async (prompt: string) => {
    setSubjectLoading(true);
    try {
      const result = await generateNewsletterSubject({ topic: prompt });
      form.setValue('subject', result.subject, { shouldValidate: true });
      toast({ title: 'Subject line generated!' });
      setSubjectDialogOpen(false);
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Error generating subject' });
    } finally {
      setSubjectLoading(false);
    }
  };

  const handleGenerateContent = async (prompt: string) => {
    setContentLoading(true);
    try {
      const result = await generateNewsletterContent({ 
        topic: prompt, 
        subject: form.getValues('subject'),
        blogName: "Jaidyblog",
      });
      form.setValue('content', result.content, { shouldValidate: true });
      toast({ title: 'Newsletter content generated!' });
      setContentDialogOpen(false);
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Error generating content' });
    } finally {
      setContentLoading(false);
    }
  };


  return (
    <>
      <div className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mail />
                  <CardTitle>Newsletter Composer</CardTitle>
                </div>
                <CardDescription>
                  Create and send a newsletter to all your subscribers.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between items-center">
                        <FormLabel>Subject Line</FormLabel>
                        <Button variant="outline" size="sm" type="button" onClick={() => setSubjectDialogOpen(true)}>
                            <Sparkles className="mr-2 h-4 w-4" />
                            Generate with AI
                        </Button>
                      </div>
                      <FormControl>
                        <Input placeholder="This Week's Top Stories" {...field} />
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
                        <div className="flex justify-between items-center">
                          <FormLabel>Email Content</FormLabel>
                            <Button variant="outline" size="sm" type="button" onClick={() => setContentDialogOpen(true)}>
                              <Sparkles className="mr-2 h-4 w-4" />
                              Generate with AI
                          </Button>
                      </div>
                      <FormControl>
                        <Textarea
                          placeholder="Start writing your amazing newsletter here..."
                          className="min-h-[300px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <div>
                  <Button type="button" variant="outline" onClick={sendTestEmail} disabled={isSendingTest}>
                    {isSendingTest && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Test Email
                  </Button>
                </div>
                <div className="flex gap-4">
                  <Button type="submit">
                    <Send className="mr-2 h-4 w-4" />
                    Send to All Subscribers
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </form>
        </Form>
        
        <Accordion type="single" collapsible defaultValue="item-1">
          <AccordionItem value="item-1">
            <Card>
              <AccordionTrigger className="p-6">
                <CardHeader className="p-0 text-left">
                  <div className="flex items-center gap-2">
                    <Eye />
                    <CardTitle>Live Preview</CardTitle>
                  </div>
                  <CardDescription>
                    This is how your newsletter will look.
                  </CardDescription>
                </CardHeader>
              </AccordionTrigger>
              <AccordionContent>
                <CardContent>
                  <div className="border rounded-lg p-6 bg-muted/20 min-h-[400px]">
                    <h2 className="text-2xl font-bold font-headline mb-4 break-words">{subject || "Newsletter Subject"}</h2>
                    <Separator className="my-4" />
                    <div className="prose dark:prose-invert max-w-none break-words">
                      {content ? content.split('\n').map((p, i) => <p key={i}>{p}</p>) : <p className="text-muted-foreground">Start typing to see your content here...</p>}
                    </div>
                  </div>
                </CardContent>
              </AccordionContent>
            </Card>
          </AccordionItem>
        </Accordion>

      </div>
      <AiGeneratorDialog
        open={isSubjectDialogOpen}
        onOpenChange={setSubjectDialogOpen}
        onGenerate={handleGenerateSubject}
        title="Generate Subject Line"
        description="Enter a topic and let AI create a catchy subject line for you."
        isLoading={isSubjectLoading}
      />
      <AiGeneratorDialog
        open={isContentDialogOpen}
        onOpenChange={setContentDialogOpen}
        onGenerate={handleGenerateContent}
        title="Generate Email Content"
        description="Enter a topic or keywords and let AI write your newsletter content."
        isLoading={isContentLoading}
      />
    </>
  );
}
