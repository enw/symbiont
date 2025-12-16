import { pipe, OCRContent } from '@screenpipe/js';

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