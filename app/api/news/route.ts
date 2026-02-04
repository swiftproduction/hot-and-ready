import { NextResponse } from 'next/server'

/**
 * EXAMPLE: Fetch News Headlines with News API
 * 
 * This API route shows how to fetch real news articles.
 * You can modify this to build news readers, daily digests, etc.
 * 
 * How to use:
 * GET request: Returns top headlines from the US
 * GET request with ?query=technology: Returns news about technology
 */

export async function GET(request: Request) {
  try {
    // Get the search query from the URL (optional)
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('query')

    // Build the News API URL
    let apiUrl: string

    if (query) {
      // Search for specific topics
      apiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&pageSize=10&sortBy=publishedAt`
    } else {
      // Get top headlines from the US
      apiUrl = `https://newsapi.org/v2/top-headlines?country=us&pageSize=10`
    }

    // Add the API key
    apiUrl += `&apiKey=${process.env.NEWS_API_KEY}`

    // Fetch the news
    const response = await fetch(apiUrl)
    const data = await response.json()

    // Check if the request was successful
    if (data.status !== 'ok') {
      throw new Error(data.message || 'Failed to fetch news')
    }

    // Return the articles
    // Each article has: title, description, url, urlToImage, publishedAt, source
    return NextResponse.json({
      articles: data.articles.map((article: any) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        image: article.urlToImage,
        publishedAt: article.publishedAt,
        source: article.source.name,
      })),
    })

  } catch (error) {
    // If something goes wrong, log it and return an error
    console.error('News API Error:', error)
    return NextResponse.json(
      { error: 'Something went wrong fetching the news' },
      { status: 500 }
    )
  }
}
