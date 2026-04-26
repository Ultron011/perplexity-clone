import { NextRequest, NextResponse } from "next/server";
import { generateAnswer, rewriteQuery } from "@/lib/llm";
import { searchWeb } from "@/lib/searxng";
import { scrapePages } from "@/lib/scraper";
import { rerankChunks } from "@/lib/embeddings";

export async function POST( request: NextRequest ) {
    const body = await request.json();
    const question = body.question;

    const rewrittenQuery = await rewriteQuery(question);

    const searchResults = await searchWeb(rewrittenQuery);

    const scrapedPages = await scrapePages(searchResults);

    const rerankedChunks = await rerankChunks(question, scrapedPages);

    const stream = await generateAnswer(question, rerankedChunks);

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
        }
    })

}