# **App Name**: PrivacyChat

## Core Features:

- Chat Interface: Enables users to send and receive text and image messages, displaying timestamps and maintaining conversation history.
- Image Upload and PII Redaction: Allows users to upload images, extracts text using OCR, detects PII (emails, phone numbers, names), and redacts it before sending.
- OpenAI Integration: Securely communicates with the OpenAI Chat Completions API, supporting GPT-4 Vision to analyze text and images and provides user-friendly error messages.
- PII Detection Tool: Uses an LLM tool that scans for PII such as email addresses and social security numbers in images, and flags any personal data.

## Style Guidelines:

- Primary color: Soft blue (#A0C4FF) to evoke trust and security.
- Background color: Very light blue (#EBF4FF) for a clean, unobtrusive backdrop.
- Accent color: Muted violet (#BDB2FF) for interactive elements and highlights, providing visual interest without compromising the secure feel.
- Body and headline font: 'Inter' sans-serif for a modern, neutral and easily readable style across the interface.
- Use minimalist line icons to represent different actions and status indicators.  Icons should consistently use the accent color.
- Clean and minimalist design with a responsive layout, optimized for desktop and tablet use. Ample white space will contribute to a sense of clarity.
- Subtle transitions and animations to provide feedback during upload, PII detection, and AI processing.