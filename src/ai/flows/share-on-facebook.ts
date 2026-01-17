
'use server';

/**
 * @fileOverview A Genkit flow for sharing a blog post on Facebook.
 *
 * This flow is designed to be triggered when a blog post is published.
 * It simulates sharing the post content and a link to a Facebook page.
 */

import { ai } from '@/ai/genkit';
import { getIntegrationStatus } from '@/lib/settings';
import { z } from 'genkit';

const ShareOnFacebookInputSchema = z.object({
  postTitle: z.string().describe('The title of the blog post.'),
  postUrl: z.string().url().describe('The URL of the blog post.'),
  postExcerpt: z.string().describe('A short excerpt or summary of the post.'),
});
export type ShareOnFacebookInput = z.infer<typeof ShareOnFacebookInputSchema>;

const ShareOnFacebookOutputSchema = z.object({
  success: z.boolean().describe('Whether the post was successfully shared.'),
  message: z.string().describe('A message indicating the result of the share action.'),
  sharedPostUrl: z.string().url().optional().describe('The URL of the simulated Facebook post.'),
});
export type ShareOnFacebookOutput = z.infer<typeof ShareOnFacebookOutputSchema>;

export async function shareOnFacebook(input: ShareOnFacebookInput): Promise<ShareOnFacebookOutput> {
  return shareOnFacebookFlow(input);
}

const shareOnFacebookFlow = ai.defineFlow(
  {
    name: 'shareOnFacebookFlow',
    inputSchema: ShareOnFacebookInputSchema,
    outputSchema: ShareOnFacebookOutputSchema,
  },
  async (input) => {
    const facebookStatus = await getIntegrationStatus('facebook');
    if (!facebookStatus.connected) {
      return {
        success: false,
        message: 'Facebook integration is not connected. Cannot share post.',
      };
    }
    
    // In a real application, you would use the Facebook Graph API to post.
    console.log(`(SIMULATED) Using Page ID: ${facebookStatus.credentials.pageId}`);
    console.log(`(SIMULATED) Sharing on Facebook: "${input.postTitle}"`);
    console.log(`Link: ${input.postUrl}`);
    console.log(`Content: ${input.postExcerpt}`);
    
    // Simulate an API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
      success: true,
      message: 'Post successfully shared to Facebook (Simulated).',
      sharedPostUrl: `https://www.facebook.com/posts/simulated-${Date.now()}`
    };
  }
);
