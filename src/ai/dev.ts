import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-image-content.ts';
import '@/ai/flows/generate-response.ts';
import '@/ai/flows/analyze-and-flag-pii.ts';
import '@/ai/flows/redact-image.ts';
