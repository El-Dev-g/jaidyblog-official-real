
'use server';

/**
 * @fileOverview A Genkit flow for sharing a blog post on Twitter (X).
 *
 * This flow is designed to be triggered when a blog post is published.
 * It generates a tweet from the post title and URL.
 */

import { ai } from '@/ai/genkit';
import { getIntegrationStatus } from '@/lib/settings';
import { z } from 'genkit';

const ShareOnTwitterInputSchema = z.object({
  postTitle: z.string().describe('The title of the blog post.'),
  postUrl: z.string().url().describe('The URL of the blog post.'),
});
export type ShareOnTwitterInput = z.infer<typeof ShareOnTwitterInputSchema>;

const ShareOnTwitterOutputSchema = z.object({
  success: z.boolean().describe('Whether the tweet was successfully posted.'),
  message: z.string().describe('A message indicating the result of the action.'),
  tweetUrl: z.string().url().optional().describe('The URL of the simulated tweet.'),
});
export type ShareOnTwitterOutput = z.infer<typeof ShareOnTwitterOutputSchema>;

export async function shareOnTwitter(input: ShareOnTwitterInput): Promise<ShareOnTwitterOutput> {
  return shareOnTwitterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTweetPrompt',
  input: { schema: ShareOnTwitterInputSchema },
  prompt: `You are a social media manager. Create a short, engaging tweet for the following blog post. 
  Include relevant hashtags. The tweet must not exceed 280 characters.
  
  Post Title: {{{postTitle}}}
  Link: {{{postUrl}}}
  
  Tweet:`,
});


const shareOnTwitterFlow = ai.defineFlow(
  {
    name: 'shareOnTwitterFlow',
    inputSchema: ShareOnTwitterInputSchema,
    outputSchema: ShareOnTwitterOutputSchema,
  },
  async (input) => {
    const twitterStatus = await getIntegrationStatus('twitter');
    if (!twitterStatus.connected) {
      return {
        success: false,
        message: 'Twitter integration is not connected. Cannot share post.',
      };
    }
    
    const llmResponse = await prompt(input);
    const tweetText = llmResponse.text;

    // In a real application, you would use the Twitter API with saved credentials to post the tweet.
    console.log(`(SIMULATED) Using API Key: ${twitterStatus.credentials.apiKey}`);
    console.log(`(SIMULATED) Tweeting: ${tweetText}`);
    
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
      success: true,
      message: 'Post successfully shared to Twitter (Simulated).',
      tweetUrl: `https://twitter.com/user/status/simulated-${Date.now()}`
    };
  }
);
