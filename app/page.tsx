"use client"

import { useState } from "react"

export default function Home() {
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!question.trim()) return

    setAnswer("")
    setLoading(true)

    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    })

    const reader = response.body!.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split("\n")
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          setAnswer(prev => prev + line.slice(6))
        }
      }
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-start pt-24 px-4">
      <div className="w-full max-w-2xl flex flex-col gap-8">
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Ask anything</h1>
          <p className="text-zinc-500 mt-2 text-sm">Powered by real-time web search</p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="What do you want to know?"
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm outline-none focus:border-zinc-600 placeholder:text-zinc-600"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-white text-black px-5 py-3 rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-zinc-200 transition-colors"
          >
            {loading ? "Thinking..." : "Ask"}
          </button>
        </form>

        {answer && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 text-sm leading-7 text-zinc-300 whitespace-pre-wrap">
            {answer}
          </div>
        )}
      </div>
    </div>
  )
}
