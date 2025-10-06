import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// FIX: Removed deprecated `getGenerativeModel` call and unused `model` variable, which was causing an error. The model should be specified directly in `generateContent` calls.

export async function generateChapters(transcript: string): Promise<string> {
    // FIX: Refactored prompt to use systemInstruction for better clarity and to follow best practices.
    // UPDATE: Added a rule to use sentence case for chapter titles based on user feedback.
    const systemInstruction = `You are an expert YouTube video editor. Analyze the video transcript provided by the user and create a detailed list of chapters (timestamps). Follow these rules strictly:
1. The first chapter must always start at 00:00.
2. Identify key topics and transition points in the transcript to create meaningful chapters.
3. Format each chapter as HH:MM:SS - Chapter Title. If the video is less than an hour, use MM:SS format. Always start with 00:00.
4. Write chapter titles using normal sentence capitalization (only capitalize the first word and proper nouns). Do not use title case where every word is capitalized.
5. Each chapter must be on a new line.
6. Do not add any extra text, explanation, or introduction before or after the list of chapters. Just provide the raw chapter list.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: transcript,
            config: {
                systemInstruction: systemInstruction,
            },
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating chapters:", error);
        throw new Error("Failed to generate chapters from Gemini API.");
    }
}

export async function generateKeywords(transcript: string): Promise<string> {
    // FIX: Refactored prompt to use systemInstruction for better clarity and to follow best practices.
    const systemInstruction = `You are a YouTube SEO expert. Based on the video transcript provided by the user, generate a list of 40 to 50 relevant SEO keywords. Follow these rules strictly:
1. All keywords must be in lowercase.
2. The entire list must be on a single line.
3. Keywords must be separated by a comma (e.g., keyword one, keyword two, keyword three).
4. Do not include a trailing comma at the end of the list.
5. Do not add any other text, explanation, or introduction. Just provide the raw comma-separated list of keywords.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: transcript,
            config: {
                systemInstruction: systemInstruction,
            },
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating keywords:", error);
        throw new Error("Failed to generate keywords from Gemini API.");
    }
}