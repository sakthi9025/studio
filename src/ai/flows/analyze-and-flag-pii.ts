'use server';
/**
 * @fileOverview This file contains a Genkit flow that analyzes images for PII (Personally Identifiable Information)
 * such as email addresses, phone numbers, and social security numbers, and flags them for review.
 *
 * @exports analyzeAndFlagPii - The main function to analyze and flag PII in images.
 * @exports AnalyzeAndFlagPiiInput - The input type for the analyzeAndFlagPii function.
 * @exports AnalyzeAndFlagPiiOutput - The output type for the analyzeAndFlagPii function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PiiRegionSchema = z.object({
  text: z.string().describe('The detected PII text.'),
  type: z.string().describe('The type of PII detected (e.g., EMAIL, PHONE_NUMBER).'),
});

const AnalyzeAndFlagPiiInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo to analyze, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'." 
    ),
});
export type AnalyzeAndFlagPiiInput = z.infer<typeof AnalyzeAndFlagPiiInputSchema>;

const AnalyzeAndFlagPiiOutputSchema = z.object({
  containsPii: z.boolean().describe('Whether the image contains PII.'),
  piiRegions: z.array(PiiRegionSchema).describe('List of PII regions found in the image.')
});
export type AnalyzeAndFlagPiiOutput = z.infer<typeof AnalyzeAndFlagPiiOutputSchema>;

export async function analyzeAndFlagPii(input: AnalyzeAndFlagPiiInput): Promise<AnalyzeAndFlagPiiOutput> {
  return analyzeAndFlagPiiFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeAndFlagPiiPrompt',
  input: {schema: AnalyzeAndFlagPiiInputSchema},
  output: {schema: AnalyzeAndFlagPiiOutputSchema},
  prompt: `You are a security expert. Your task is to analyze the given image and determine if it contains any PII (Personally Identifiable Information).

  Here are some examples of PII you should look for:
  - Email addresses (e.g., user@example.com)
  - Phone numbers (e.g., +1-555-555-5555)
  - Social Security numbers (e.g., XXX-XX-XXXX)
  - Names (e.g., John Doe, Jane Smith)
  - Credit Card Numbers
  - Addresses
  - Dates of Birth

  Analyze the following image and set the "containsPii" field to true if any PII is found. Also, populate the "piiRegions" array with objects containing the text and type of PII found.

  Image: {{media url=imageDataUri}}
  If no PII is found, set "containsPii" to false and the "piiRegions" array to empty.
  Return the output in JSON format.
`,
});

const analyzeAndFlagPiiFlow = ai.defineFlow(
  {
    name: 'analyzeAndFlagPiiFlow',
    inputSchema: AnalyzeAndFlagPiiInputSchema,
    outputSchema: AnalyzeAndFlagPiiOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
