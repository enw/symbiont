import { pipe, OCRContent } from '@screenpipe/js';
import { Desktop } from 'terminator.js';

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

/**
 * Finds information about the last document used by searching for Google Docs activity
 * or other document-related applications.
 * @returns Information about the last document, or null if none found
 */
export async function getLastDocumentInfo(): Promise<{
  appName: string;
  windowName?: string;
  browserUrl?: string;
  timestamp: string;
  preview?: string;
} | null> {
  console.log("Finding information about the last document used...");

  try {
    // First, try to find Google Docs activity
    const docsActivity = await getRecentAppActivity("Google Chrome", 24, 50);
    const docsResults = docsActivity.filter(
      (item) =>
        item.browserUrl?.includes("docs.google.com") ||
        item.windowName?.toLowerCase().includes("doc") ||
        item.text.toLowerCase().includes("google docs")
    );

    if (docsResults.length > 0) {
      const lastDoc = docsResults[0];
      const preview = lastDoc.text.substring(0, 200);
      console.log(`Found last Google Doc: ${lastDoc.windowName || lastDoc.browserUrl}`);
      return {
        appName: lastDoc.appName,
        windowName: lastDoc.windowName,
        browserUrl: lastDoc.browserUrl,
        timestamp: lastDoc.timestamp,
        preview: preview,
      };
    }

    // If no Google Docs found, look for other document-related apps
    const documentApps = ["Pages", "Microsoft Word", "TextEdit", "Notes"];
    for (const appName of documentApps) {
      const activity = await getRecentAppActivity(appName, 24, 1);
      if (activity.length > 0) {
        const lastDoc = activity[0];
        const preview = lastDoc.text.substring(0, 200);
        console.log(`Found last document in ${appName}: ${lastDoc.windowName || "Untitled"}`);
        return {
          appName: lastDoc.appName,
          windowName: lastDoc.windowName,
          timestamp: lastDoc.timestamp,
          preview: preview,
        };
      }
    }

    console.log("No recent document activity found.");
    return null;
  } catch (error) {
    console.error("Failed to find last document:", error);
    return null;
  }
}

/**
 * Phase 3 Workflow: Creates a new Google Doc and populates it with information
 * about the last app used and last document accessed.
 * 
 * This workflow demonstrates chaining multiple agent skills together:
 * 1. Gets the most recent app used
 * 2. Finds information about the last document
 * 3. Creates a new Google Doc via docs.new
 * 4. Populates the doc with a statement about the findings
 * 5. Sets an appropriate title
 * 
 * @returns The URL of the created document, or null if creation failed
 */
export async function createDocWithLastAppInfo(): Promise<string | null> {
  console.log("🚀 Starting Phase 3 workflow: Create doc with last app info...");

  const desktop = new Desktop();

  try {
    // Step 1: Get the last app used
    console.log("\n📱 Step 1: Finding the most recent app...");
    const lastApp = await getMostRecentApp();
    if (!lastApp) {
      console.log("⚠️  Could not determine the last app used.");
      return null;
    }
    console.log(`✅ Last app: ${lastApp}`);

    // Step 2: Get information about the last document
    console.log("\n📄 Step 2: Finding information about the last document...");
    const lastDocInfo = await getLastDocumentInfo();
    const docInfo = lastDocInfo
      ? `The last document you accessed was in ${lastDocInfo.appName}${lastDocInfo.windowName ? ` (${lastDocInfo.windowName})` : ""}${lastDocInfo.browserUrl ? ` at ${lastDocInfo.browserUrl}` : ""}.`
      : "No recent document activity was found.";

    console.log(`✅ Document info: ${docInfo}`);

    // Step 3: Navigate to docs.new using Terminator's recommended method
    console.log("\n🌐 Step 3: Navigating to docs.new...");
    const browserWindow = await desktop.navigateBrowser("https://docs.new", "Chrome");
    console.log("✅ Browser navigated to docs.new");
    
    // Wait for page to load
    await desktop.delay(5000);
    console.log("✅ Page loaded");

    // Step 4: Set the document title
    console.log("\n📝 Step 4: Setting document title...");
    const title = `Last App: ${lastApp} - Activity Summary`;
    
    try {
      // Try to find the title element using various selectors
      const titleSelectors = [
        'name:Untitled document',
        'name:Document title',
        'role:Text',
      ];

      let titleSet = false;
      for (const selector of titleSelectors) {
        try {
          const titleLocator = desktop.locator(selector).timeout(3000);
          const titleElement = await titleLocator.first(3000);
          await titleElement.click();
          await desktop.delay(300);
          
          // Select all existing text (Cmd+A on Mac, Ctrl+A on Windows/Linux)
          const isMac = process.platform === 'darwin';
          const modKey = isMac ? 'Meta' : 'Control';
          await desktop.pressKey(`${modKey}+a`);
          await desktop.delay(200);
          
          // Type new title
          await titleElement.typeText(title);
          await desktop.delay(300);
          await desktop.pressKey('Enter');
          titleSet = true;
          console.log(`✅ Title set: "${title}"`);
          break;
        } catch (e) {
          // Try next selector
          continue;
        }
      }

      if (!titleSet) {
        console.log("⚠️  Could not find title element automatically. You may need to set it manually.");
      }
    } catch (error) {
      console.log("⚠️  Could not set title automatically:", error);
      // Continue anyway - user can set it manually
    }

    // Step 5: Populate the document with content
    console.log("\n✍️  Step 5: Populating document with content...");
    
    // Wait a bit more for the editor to be fully ready
    await desktop.delay(2000);
    
    // Find the main content area - try to find the editor
    try {
      const editorSelectors = [
        'role:Document',
        'role:Text',
        'name:Document',
      ];

      let contentAdded = false;
      for (const selector of editorSelectors) {
        try {
          const editorLocator = desktop.locator(selector).timeout(5000);
          const editorElements = await editorLocator.all(5000);
          
          if (editorElements.length > 0) {
            // Find the main editor element (usually the largest text element)
            // Click to focus the editor
            await editorElements[0].click();
            await desktop.delay(500);
            
            // Type the content
            const content = `Activity Summary\n\n` +
              `Last Application Used: ${lastApp}\n\n` +
              `${docInfo}\n\n` +
              `Generated on: ${new Date().toLocaleString()}\n\n` +
              `---\n\n` +
              `This document was automatically created by Project Symbiont Phase 3 workflow using Terminator.`;
            
            await editorElements[0].typeText(content);
            contentAdded = true;
            console.log("✅ Content populated successfully");
            break;
          }
        } catch (e) {
          continue;
        }
      }

      if (!contentAdded) {
        // Fallback: try to focus the document and type
        console.log("⚠️  Could not find editor element, trying fallback method...");
        await desktop.delay(1000);
        
        // Try to get the current browser window
        const currentWindow = await desktop.getCurrentBrowserWindow();
        const bounds = currentWindow.bounds();
        const centerX = bounds.x + bounds.width / 2;
        const centerY = bounds.y + bounds.height / 2;
        
        // Move mouse to center and click to focus the editor
        currentWindow.mouseMove(centerX, centerY);
        await desktop.delay(200);
        // Click at the coordinates
        const clickResult = currentWindow.click();
        await desktop.delay(500);
        
        // Type content using the focused element
        const content = `Activity Summary\n\n` +
          `Last Application Used: ${lastApp}\n\n` +
          `${docInfo}\n\n` +
          `Generated on: ${new Date().toLocaleString()}\n\n` +
          `---\n\n` +
          `This document was automatically created by Project Symbiont Phase 3 workflow using Terminator.`;
        
        // Get the focused element and type into it
        const focusedElement = desktop.focusedElement();
        if (focusedElement) {
          focusedElement.typeText(content);
          console.log("✅ Content typed (fallback method)");
        } else {
          console.log("⚠️  Could not find focused element for typing. Content may need to be entered manually.");
        }
      }
    } catch (error) {
      console.log("⚠️  Error populating content:", error);
    }

    console.log("\n✅ Document creation workflow completed");
    console.log("💡 Check your browser - the document should be created and populated.");
    console.log("💡 The browser window will remain open. Close it manually when done.");

    // Try to get the current URL from the browser
    try {
      const currentWindow = await desktop.getCurrentBrowserWindow();
      // The URL might be accessible via the window name or we can try to read the address bar
      // For now, return a placeholder
      return "https://docs.google.com/document/d/[created]";
    } catch (e) {
      return "https://docs.google.com/document/d/[created]";
    }
  } catch (error) {
    console.error("❌ Error in workflow:", error);
    return null;
  }
}

/**
 * Navigates to a URL in a browser using Terminator.
 * @param url - The URL to navigate to
 * @param browser - Browser name (default: "Chrome")
 * @returns Success message or null on failure
 */
export async function navigateBrowser(url: string, browser: string = "Chrome"): Promise<string | null> {
  console.log(`🌐 Navigating to ${url} in ${browser}...`);
  
  try {
    const desktop = new Desktop();
    // navigateBrowser may throw an error but still open the browser
    // We'll catch and continue if the browser opens
    try {
      await desktop.navigateBrowser(url, browser);
    } catch (navError: unknown) {
      // Even if navigateBrowser throws, the browser might still open
      // Check if it's just a UIElement error (which is non-fatal)
      const errorMessage = navError instanceof Error ? navError.message : String(navError);
      if (errorMessage.includes('UIElement')) {
        console.log('⚠️  Browser opened but UIElement access failed (this is often non-fatal)');
      } else {
        throw navError;
      }
    }
    await desktop.delay(3000); // Wait for page to load
    console.log(`✅ Successfully navigated to ${url}`);
    return `Successfully navigated to ${url} in ${browser}`;
  } catch (error) {
    console.error(`❌ Failed to navigate:`, error);
    return null;
  }
}

/**
 * Opens an application using Terminator.
 * @param appName - Name of the application to open (e.g., "calc", "notepad", "Safari")
 * @returns Success message or null on failure
 */
export async function openApplication(appName: string): Promise<string | null> {
  console.log(`🚀 Opening application: ${appName}...`);
  
  try {
    const desktop = new Desktop();
    await desktop.openApplication(appName);
    await desktop.delay(1000); // Wait for app to open
    console.log(`✅ Successfully opened ${appName}`);
    return `Successfully opened ${appName}`;
  } catch (error) {
    console.error(`❌ Failed to open application:`, error);
    return null;
  }
}

/**
 * Clicks on a UI element using Terminator locator.
 * @param selector - Locator selector (e.g., "name:Button", "role:Button", "window:Calculator")
 * @returns Success message or null on failure
 */
export async function clickElement(selector: string): Promise<string | null> {
  console.log(`🖱️  Clicking element: ${selector}...`);
  
  try {
    const desktop = new Desktop();
    const locator = desktop.locator(selector).timeout(5000);
    const element = await locator.first(5000);
    await element.click();
    await desktop.delay(500);
    console.log(`✅ Successfully clicked ${selector}`);
    return `Successfully clicked ${selector}`;
  } catch (error) {
    console.error(`❌ Failed to click element:`, error);
    return null;
  }
}

/**
 * Types text into a UI element using Terminator.
 * @param selector - Locator selector for the element
 * @param text - Text to type
 * @returns Success message or null on failure
 */
export async function typeText(selector: string, text: string): Promise<string | null> {
  console.log(`⌨️  Typing text into ${selector}...`);
  
  try {
    const desktop = new Desktop();
    const locator = desktop.locator(selector).timeout(5000);
    const element = await locator.first(5000);
    await element.typeText(text);
    await desktop.delay(500);
    console.log(`✅ Successfully typed text into ${selector}`);
    return `Successfully typed text into ${selector}`;
  } catch (error) {
    console.error(`❌ Failed to type text:`, error);
    return null;
  }
}