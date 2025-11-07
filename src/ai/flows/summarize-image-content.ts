'use server';
/**
 * @fileOverview Provides a summary of the content of an image.
 *
 * - summarizeImageContent - A function that takes an image as input and returns a summary of its content.
 * - SummarizeImageContentInput - The input type for the summarizeImageContent function.
 * - SummarizeImageContentOutput - The return type for the summarizeImageContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeImageContentInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SummarizeImageContentInput = z.infer<typeof SummarizeImageContentInputSchema>;

const SummarizeImageContentOutputSchema = z.object({
  summary: z.string().describe('A brief summary of the content in the image.'),
});
export type SummarizeImageContentOutput = z.infer<typeof SummarizeImageContentOutputSchema>;

export async function summarizeImageContent(input: SummarizeImageContentInput): Promise<SummarizeImageContentOutput> {
  return summarizeImageContentFlow(input);
}

const summarizeImageContentPrompt = ai.definePrompt({
  name: 'summarizeImageContentPrompt',
  input: {schema: SummarizeImageContentInputSchema},
  output: {schema: SummarizeImageContentOutputSchema},
  prompt: `You are an AI assistant that summarizes the content of an image. Provide a brief summary of what the image contains.

Image: {{media url=imageDataUri}}`,
});

const summarizeImageContentFlow = ai.defineFlow(
  {
    name: 'summarizeImageContentFlow',
    inputSchema: SummarizeImageContentInputSchema,
    outputSchema: SummarizeImageContentOutputSchema,
  },
  async input => {
    const {output} = await summarizeImageContentPrompt(input);
    return output!;
  }
);
