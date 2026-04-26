import OpenAI from "openai";
    
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function rewriteQuery(userQuery: string): Promise<string> {

    const SYSTEM_PROMPT = "You are a Query Rewriter. Your job is to rewrite user query. Return a short concise search optimized query"

    const response = await client.responses.create({
        model: "gpt-5.1",
        input: [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": userQuery}
        ]
    })

    return response.output_text;
}

export async function generateAnswer(question: string, chunks: string[]): Promise<ReadableStream> {

    const SYSTEM_PROMPT = "You are a helpful AI assistant. You will be given a user question and a set of context chunks retrieved from the web. Answer the question using only the information in the provided context. Be concise and cite your sources by adding [1], [2], etc. after each sentence that uses information from the context. If the context doesn't contain enough information to answer, say so."

    const context = chunks.map((chunk, i) => `[${i + 1}] ${chunk}`).join("\n\n")

    const stream = await client.responses.create({
        model: "gpt-5.1",
        stream: true,
        input: [
            {role: "system", content: SYSTEM_PROMPT},
            {role: "user", content: `Question: ${question}\n\nContext:\n${context}`}
        ]
    })
    

    return new ReadableStream({
        async start(controller) {
                
            const encoder = new TextEncoder()
            for await (const event of stream) {
                if (event.type === "response.output_text.delta") {
                    const text = event.delta
                    if (text) {
                        controller.enqueue(encoder.encode(`data: ${text}\n\n`))
                    }
                }
            }
            controller.close()
        }
    })
}

