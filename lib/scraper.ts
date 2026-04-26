import * as cheerio from "cheerio";
import { SearchResult } from "./searxng";

export interface ScrapedPage {
    url: string
    title: string
    text: string
}

async function scrapePage(url: string): Promise<string> {
    const html = await fetch(url).then(res => res.text());
    const $ = cheerio.load(html)
    $('script, style').remove()
    return $('body').text().trim()
}

export async function scrapePages(results: SearchResult[]): Promise<ScrapedPage[]> {
    const scraped = await Promise.all(
        results.map(async (result) => {
            try {
                const text = await scrapePage(result.url)
                return { url: result.url, title: result.title, text }
            } catch {
                return null
            }
        })
    )

    const filteredScraped = scraped.filter(result => {
        return result !== null;
    })

    return filteredScraped;
}