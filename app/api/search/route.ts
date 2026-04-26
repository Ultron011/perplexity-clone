import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const query = request.nextUrl.searchParams.get('q');

    if (!query) {
        return NextResponse.json({ error: "query is required" }, { status: 400 });
    }
    const data = await fetch(`http://localhost:8080/search?q=${query}&format=json`).then(res => res.json())
    return NextResponse.json(data, { status: 200 })
}