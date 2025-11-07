'use server';
/**
 * @fileOverview This file contains a Genkit flow that redacts specified regions of an image.
 *
 * @exports redactImage - The main function to redact an image.
 * @exports RedactImageInput - The input type for the redactImage function.
 * @exports RedactImageOutput - The output type for the redactImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RedactImageInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo to redact, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  redactions: z.array(z.string()).describe('An array of text strings to redact from the image.'),
});
export type RedactImageInput = z.infer<typeof RedactImageInputSchema>;

const RedactImageOutputSchema = z.object({
  redactedImageDataUri: z
    .string()
    .describe(
      "The redacted image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RedactImageOutput = z.infer<typeof RedactImageOutputSchema>;

export async function redactImage(input: RedactImageInput): Promise<RedactImageOutput> {
  return redactImageFlow(input);
}

const redactImageFlow = ai.defineFlow(
  {
    name: 'redactImageFlow',
    inputSchema: RedactImageInputSchema,
    outputSchema: RedactImageOutputSchema,
  },
  async ({ imageDataUri, redactions }) => {
    if (redactions.length === 0) {
      return { redactedImageDataUri: imageDataUri };
    }
    
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview',
      prompt: [
        { media: { url: imageDataUri } },
        {
          text: `Redact the following items from the image with black boxes: ${redactions.join(
            ', '
          )}`,
        },
      ],
      config: {
        responseModalities: ['IMAGE'],
      },
    });

    if (!media?.url) {
      throw new Error('Failed to generate redacted image.');
    }

    return { redactedImageDataUri: media.url };
  }
);
