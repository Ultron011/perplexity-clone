import OpenAI from "openai"
import { ScrapedPage } from "./scraper";

function chunkText(text: string): string[] {
    const chunks = [];
    for (let i = 0; i < text.length; i += 500) {
        chunks.push(text.slice(i, i + 500));
    }
    return chunks;
}


async function embedText(text: string): Promise<number[]> {

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const response = await client.embeddings.create({
        model: 'text-embedding-3-small',
        input: text
    })

    return response.data[0].embedding;
}

function cosineSimilarity(a: number[], b: number[]): number {
    const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return dot / (magA * magB);
}

export async function rerankChunks(question: string, pages: ScrapedPage[]): Promise<string[]> {
    const questionVector = await embedText(question);

    const allChunks: { text: string, score: number }[] = []

    await Promise.all(
        pages.map(async (page) => {
            const chunks = chunkText(page.text)
            await Promise.all(
                chunks.map(async (chunk) => {
                    const chunkVector = await embedText(chunk)
                    const score = cosineSimilarity(questionVector, chunkVector)
                    allChunks.push({ text: chunk, score })
                })
            )
        })
    )

    return allChunks
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(chunk => chunk.text)
}