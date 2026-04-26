export interface SearchResult {
    url: string
    title: string
    content: string
}

export async function searchWeb(query: string): Promise<SearchResult[]> {

    const data = await fetch(`http://localhost:8080/search?q=${query}&format=json`).then(res => res.json());
    return data.results;
}