import { NextResponse } from "next/server";
import OpenAI from "openai";

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

// GET = health check (prevents 404 in browser)
export async function GET() {
  return NextResponse.json({
    status: "OK",
    message: "AI Counsellor API is live"
  });
}

// POST = actual counsellor logic
export async function POST(req: Request) {
  try {
    const { message, profile } = await req.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY not set" },
        { status: 500 }
      );
    }

    const prompt = `
You are an empathetic AI career counsellor.
Student profile: ${JSON.stringify(profile)}
User question: ${message}
Give clear, supportive, structured advice.
`;

    const completion = await groq.chat.completions.create({
      model: "llama3-70b-8192",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    });

    return NextResponse.json({
      reply: completion.choices[0].message.content
    });

  } catch (err) {
    return NextResponse.json(
      { error: "Counsellor failed" },
      { status: 500 }
    );
  }
}