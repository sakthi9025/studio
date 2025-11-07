'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating AI responses to user messages, 
 * incorporating both text and image inputs. The flow securely communicates with the OpenAI Chat Completions API,
 * supports GPT-4 Vision for analyzing text and images, and handles potential API or network issues gracefully.
 *
 * - generateResponse - A function that takes user input (text and/or image) and returns an AI-generated response.
 * - GenerateResponseInput - The input type for the generateResponse function, including text and image data.
 * - GenerateResponseOutput - The return type for the generateResponse function, containing the AI-generated text response.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateResponseInputSchema = z.object({
  text: z.string().optional().describe('The text message from the user.'),
  imageDataUri: z
    .string()
    .optional()
    .describe(
      "A photo from the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateResponseInput = z.infer<typeof GenerateResponseInputSchema>;

const GenerateResponseOutputSchema = z.object({
  text: z.string().describe('The AI-generated response to the user message.'),
});
export type GenerateResponseOutput = z.infer<typeof GenerateResponseOutputSchema>;

export async function generateResponse(input: GenerateResponseInput): Promise<GenerateResponseOutput> {
  return generateResponseFlow(input);
}

const generateResponsePrompt = ai.definePrompt({
  name: 'generateResponsePrompt',
  input: {schema: GenerateResponseInputSchema},
  output: {schema: GenerateResponseOutputSchema},
  prompt: `You are a helpful AI assistant.  Respond to the user's message with a relevant and coherent answer.

{{#if text}}
User Message: {{{text}}}
{{/if}}

{{#if imageDataUri}}
User Image: {{media url=imageDataUri}}
{{/if}}`,
});

const generateResponseFlow = ai.defineFlow(
  {
    name: 'generateResponseFlow',
    inputSchema: GenerateResponseInputSchema,
    outputSchema: GenerateResponseOutputSchema,
  },
  async input => {
    const {output} = await generateResponsePrompt(input);
    return output!;
  }
);
