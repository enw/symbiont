import { pipe, OCRContent } from '@screenpipe/js';

export interface ScreenContent {
  text: string;
  appName: string;
  timestamp: string;
  browserUrl?: string;
  windowName?: string;
}

export interface SearchResult {
  text: string;
  appName: string;
  timestamp: string;
  browserUrl?: string;
  windowName?: string;
  relevance?: string;
}

/**
 * Queries Screenpipe to find the name of the most recently used application.
 * @returns The name of the application as a string, or null if no recent activity is found.
 */
export async function getMostRecentApp(): Promise<string | null> {
  console.log("Querying Screenpipe for the most recent application...");

  try {
    const results = await pipe.queryScreenpipe({
      contentType: "ocr",
      limit: 1, // We only need the most recent event
    });

    if (results && results.data.length > 0) {
      const mostRecentItem = results.data[0];
      
      if (mostRecentItem.type === "OCR") {
        const ocrItem = mostRecentItem.content as OCRContent;
        const appName = ocrItem.appName;
        console.log(`Found most recent app: ${appName}`);
        return appName;
      }
    }
    
    console.log("No recent OCR events found.");
    return null;

  } catch (error) {
    console.error("Failed to query Screenpipe:", error);
    return null;
  }
}

/**
 * Queries Screenpipe to find the last URL visited in Chrome.
 * @returns The URL as a string, or null if no recent activity is found.
 */
export async function getLastChromeUrl(): Promise<string | null> {
  console.log("Querying Screenpipe for the last Chrome URL...");

  try {
    const results = await pipe.queryScreenpipe({
      contentType: "ocr",
      appName: "Google Chrome",
      limit: 1, // We only need the most recent event
    });

    if (results && results.data.length > 0) {
      const mostRecentItem = results.data[0];
      
      if (mostRecentItem.type === "OCR") {
        const ocrItem = mostRecentItem.content as OCRContent;
        const browserUrl = ocrItem.browserUrl;
        if (browserUrl) {
          console.log(`Found last Chrome URL: ${browserUrl}`);
          return browserUrl;
        }
      }
    }
    
    console.log("No recent Chrome activity found.");
    return null;

  } catch (error) {
    console.error("Failed to query Screenpipe:", error);
    return null;
  }
}

/**
 * Gets the current text content visible on the screen.
 * @returns The current screen content with text, app name, and metadata.
 */
export async function getCurrentScreenContent(): Promise<ScreenContent | null> {
  console.log("Querying Screenpipe for current screen content...");

  try {
    const results = await pipe.queryScreenpipe({
      contentType: "ocr",
      limit: 1,
    });

    if (results && results.data.length > 0) {
      const item = results.data[0];
      
      if (item.type === "OCR") {
        const ocrItem = item.content as OCRContent;
        return {
          text: ocrItem.text || "",
          appName: ocrItem.appName || "",
          timestamp: ocrItem.timestamp || new Date().toISOString(),
          browserUrl: ocrItem.browserUrl,
          windowName: ocrItem.windowName,
        };
      }
    }
    
    return null;

  } catch (error) {
    console.error("Failed to query Screenpipe:", error);
    return null;
  }
}

/**
 * Summarizes the text currently visible on the screen.
 * This is a placeholder that returns the text - in a full implementation,
 * you might want to use an LLM to generate an actual summary.
 * @returns A summary of the current screen text.
 */
export async function summarizeScreenText(): Promise<string | null> {
  console.log("Getting screen text for summarization...");

  const content = await getCurrentScreenContent();
  
  if (!content || !content.text) {
    return "No text content found on the current screen.";
  }

  // For now, return the text with a note that it could be summarized
  // In a full implementation, you could call an LLM here
  const textPreview = content.text.length > 500 
    ? content.text.substring(0, 500) + "..."
    : content.text;

  return `Current screen content from ${content.appName}:\n\n${textPreview}`;
}

/**
 * Searches for documents or content containing the specified search term.
 * @param searchTerm - The text to search for
 * @param limit - Maximum number of results to return (default: 10)
 * @param appName - Optional filter by application name
 * @returns Array of search results matching the term
 */
export async function searchDocuments(
  searchTerm: string,
  limit: number = 10,
  appName?: string
): Promise<SearchResult[]> {
  console.log(`Searching Screenpipe for: "${searchTerm}"`);

  try {
    const queryParams: any = {
      q: searchTerm,
      contentType: "ocr",
      limit: limit,
    };

    if (appName) {
      queryParams.appName = appName;
    }

    const results = await pipe.queryScreenpipe(queryParams);

    if (results && results.data.length > 0) {
      return results.data
        .filter(item => item.type === "OCR")
        .map(item => {
          const ocrItem = item.content as OCRContent;
          return {
            text: ocrItem.text || "",
            appName: ocrItem.appName || "",
            timestamp: ocrItem.timestamp || "",
            browserUrl: ocrItem.browserUrl,
            windowName: ocrItem.windowName,
          };
        });
    }
    
    return [];

  } catch (error) {
    console.error("Failed to search Screenpipe:", error);
    return [];
  }
}

/**
 * Finds documents where the user was writing about a specific topic.
 * @param topic - The topic or keyword to search for
 * @param limit - Maximum number of results to return (default: 5)
 * @returns Array of search results where the topic was mentioned
 */
export async function findDocumentsByTopic(
  topic: string,
  limit: number = 5
): Promise<SearchResult[]> {
  console.log(`Finding documents about: "${topic}"`);

  // Search for the topic across all content
  return await searchDocuments(topic, limit);
}

/**
 * Gets recent activity from a specific application.
 * @param appName - The name of the application to query
 * @param hours - Number of hours to look back (default: 1)
 * @param limit - Maximum number of results to return (default: 20)
 * @returns Array of recent activity from the specified app
 */
export async function getRecentAppActivity(
  appName: string,
  hours: number = 1,
  limit: number = 20
): Promise<ScreenContent[]> {
  console.log(`Getting recent activity from ${appName} (last ${hours} hour(s))...`);

  try {
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const endTime = new Date().toISOString();

    const results = await pipe.queryScreenpipe({
      contentType: "ocr",
      appName: appName,
      startTime: startTime,
      endTime: endTime,
      limit: limit,
    });

    if (results && results.data.length > 0) {
      return results.data
        .filter(item => item.type === "OCR")
        .map(item => {
          const ocrItem = item.content as OCRContent;
          return {
            text: ocrItem.text || "",
            appName: ocrItem.appName || "",
            timestamp: ocrItem.timestamp || "",
            browserUrl: ocrItem.browserUrl,
            windowName: ocrItem.windowName,
          };
        });
    }
    
    return [];

  } catch (error) {
    console.error("Failed to query Screenpipe:", error);
    return [];
  }
}

/**
 * Gets all URLs visited in Chrome within a time period.
 * @param hours - Number of hours to look back (default: 24)
 * @param limit - Maximum number of results to return (default: 50)
 * @returns Array of URLs visited in Chrome
 */
export async function getChromeHistory(
  hours: number = 24,
  limit: number = 50
): Promise<string[]> {
  console.log(`Getting Chrome history (last ${hours} hour(s))...`);

  try {
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const endTime = new Date().toISOString();

    const results = await pipe.queryScreenpipe({
      contentType: "ocr",
      appName: "Google Chrome",
      startTime: startTime,
      endTime: endTime,
      limit: limit,
    });

    if (results && results.data.length > 0) {
      const urls = new Set<string>();
      
      results.data
        .filter(item => item.type === "OCR")
        .forEach(item => {
          const ocrItem = item.content as OCRContent;
          if (ocrItem.browserUrl) {
            urls.add(ocrItem.browserUrl);
          }
        });

      return Array.from(urls);
    }
    
    return [];

  } catch (error) {
    console.error("Failed to query Screenpipe:", error);
    return [];
  }
}