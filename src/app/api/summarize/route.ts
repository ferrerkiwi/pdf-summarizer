import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { PDFParse } from 'pdf-parse';

// Initialize the Gemini client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    // 1. Extract the form data
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Invalid file type. Please upload a PDF.' }, { status: 400 });
    }

    // 2. Read the PDF file into a buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 3. Extract text from the PDF using pdf-parse
    let extractedText = '';
    try {
      const parser = new PDFParse({ data: buffer });
      const textResult = await parser.getText();
      extractedText = textResult.text;
    } catch (parseError) {
      console.error('PDF parsing error:', parseError);
      return NextResponse.json({ error: 'Failed to extract text from the PDF. The file might be corrupted or scanned without OCR.' }, { status: 500 });
    }

    if (!extractedText || extractedText.trim().length === 0) {
      return NextResponse.json({ error: 'No text could be extracted from this PDF.' }, { status: 400 });
    }

    // 4. Summarize the text using Gemini API
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'Gemini API key is not configured on the server.' }, { status: 500 });
    }

    const prompt = `Please provide a comprehensive summary of the following document text. Structure your summary with clear headings and bullet points where appropriate to make it easy to read.

Document Text:
${extractedText.substring(0, 100000)} // Limit to roughly 100k characters for safety, though Gemini handles more.
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });

    const summaryText = response.text;

    return NextResponse.json({ summary: summaryText });

  } catch (error: any) {
    console.error('Summarization error:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred during summarization.' }, 
      { status: 500 }
    );
  }
}
