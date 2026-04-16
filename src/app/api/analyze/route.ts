import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { content } = await req.json();

    const result = await generateObject({
      model: google('gemini-3.1-flash-lite-preview'), 
      schema: z.object({
        title: z.string().describe('일기 내용에 어울리는 감성적인 제목'),
        sentiment: z.enum(['HAPPY', 'SAD', 'ANGRY', 'SURPRISED', 'NEUTRAL']).describe('Dominant sentiment'),
        analysis: z.string().describe('일기 내용에 대한 2~3문장의 따뜻한 공감 및 분석'),
      }),
      prompt: `다음은 사용자가 작성한 일기입니다. 이 일기를 분석하여 적절한 제목, 감성 상태(HAPPY, SAD, ANGRY, SURPRISED, NEUTRAL 중 하나), 그리고 분석 내용을 한국어로 작성해 주세요.
      
      일기: ${content}`,
    });

    return result.toJsonResponse();
  } catch (error: any) {
    console.error('AI Analysis Error:', error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
