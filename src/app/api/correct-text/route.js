import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
      return NextResponse.json({ error: "Gemini API key not configured. Please add it to your .env.local file." }, { status: 500 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are an expert editor. Fix the spelling and grammar mistakes in the following text. 
      Maintain the original tone and format (HTML if present). 
      Return ONLY the corrected text, nothing else.
      
      Text to correct:
      ${text}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const correctedText = response.text().trim();

    return NextResponse.json({ correctedText });
  } catch (error) {
    console.error("Gemini Error:", error);
    return NextResponse.json({ error: "Failed to correct text. Please check your API key and try again." }, { status: 500 });
  }
}
