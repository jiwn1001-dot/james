import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { content } = await req.json();

  const result = await generateObject({
    model: google('gemini-3.1-flash-lite-preview'),
    schema: z.object({
      title: z.string().describe('A creative title for the diary entry'),
      sentiment: z.enum(['HAPPY', 'SAD', 'ANGRY', 'SURPRISED', 'NEUTRAL']).describe('The dominant sentiment of the diary'),
      analysis: z.string().describe('A brief (2-3 sentences) analysis of the diary content'),
    }),
    prompt: `Analyze the following diary entry and provide a title, a sentiment, and a brief analysis.
    
    Diary: ${content}`,
  });

  return result.toJsonResponse();
}
