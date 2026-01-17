
'use server';

/**
 * @fileOverview An AI tool to analyze writing for grammar, style, and readability.
 *
 * - analyzeWriting - A function that provides feedback on a given piece of text.
 * - AnalyzeWritingInput - The input type for the analyzeWriting function.
 * - AnalyzeWritingOutput - The return type for the analyzeWriting function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeWritingInputSchema = z.object({
  content: z.string().describe('The text content to be analyzed.'),
});
export type AnalyzeWritingInput = z.infer<typeof AnalyzeWritingInputSchema>;

const AnalyzeWritingOutputSchema = z.object({
  grammarSuggestions: z.array(z.string()).describe('A list of sentences with grammar errors and explanations on how to fix them.'),
  styleSuggestions: z.array(z.string()).describe('A list of suggestions to improve writing style, clarity, and engagement.'),
  readabilityScore: z.number().describe('A Flesch-Kincaid grade level readability score.'),
  summary: z.string().describe('A one-sentence summary of the main point of the text.'),
});
export type AnalyzeWritingOutput = z.infer<typeof AnalyzeWritingOutputSchema>;

export async function analyzeWriting(input: AnalyzeWritingInput): Promise<AnalyzeWritingOutput> {
  return analyzeWritingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeWritingPrompt',
  input: { schema: AnalyzeWritingInputSchema },
  output: { schema: AnalyzeWritingOutputSchema },
  prompt: `You are a helpful and friendly writing coach. Your goal is to provide clear, constructive feedback to help users improve their writing.

  Analyze the following text:
  ---
  {{{content}}}
  ---

  Please provide the following analysis:
  1.  **Grammar Suggestions**: Identify any grammatical errors. For each, provide the incorrect sentence and a brief, clear explanation of how to fix it. If there are no errors, return an empty array.
  2.  **Style Suggestions**: Provide 3-5 actionable tips to improve the writing style. Focus on things like clarity, conciseness, tone, and engagement.
  3.  **Readability Score**: Calculate the Flesch-Kincaid grade level for the text.
  4.  **Summary**: Write a single, concise sentence that summarizes the main point of the text.
  `,
});

const analyzeWritingFlow = ai.defineFlow(
  {
    name: 'analyzeWritingFlow',
    inputSchema: AnalyzeWritingInputSchema,
    outputSchema: AnalyzeWritingOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
