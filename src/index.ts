import { pipe, OCRContent } from '@screenpipe/js';
import { promises as fs } from 'fs';
import path from 'path';

console.log("Initializing Symbiont using the Screenpipe JS SDK...");

const POLLING_INTERVAL = 5000; // 5 seconds
const CONTEXT_FILE = path.join(process.cwd(), 'context.json');

interface AppContext {
  lastTimestamp: string;
}

let context: AppContext = {
  lastTimestamp: new Date(Date.now() - POLLING_INTERVAL).toISOString(),
};

async function saveContext() {
  try {
    await fs.writeFile(CONTEXT_FILE, JSON.stringify(context, null, 2));
  } catch (error) {
    console.error("Error saving context:", error);
  }
}

async function loadContext() {
  try {
    const data = await fs.readFile(CONTEXT_FILE, 'utf-8');
    context = JSON.parse(data) as AppContext;
    console.log(`Loaded context. Resuming from timestamp: ${context.lastTimestamp}`);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      console.log("No context file found. Starting fresh and creating one.");
      await saveContext();
    } else {
      console.error("Error loading context:", error);
    }
  }
}

async function pollForNewEvents() {
  console.log(`\nPolling for new events since ${context.lastTimestamp}...`);
  
  try {
    const results = await pipe.queryScreenpipe({
      startTime: context.lastTimestamp,
      contentType: "ocr",
    });

    if (results && results.data.length > 0) {
      console.log(`Found ${results.data.length} new event(s).`);
      let updated = false;
      
      for (const item of results.data) {
        if (item.type === "OCR") {
          const ocrItem = item.content as OCRContent;
          
          console.log("--- New Screen Event ---");
          console.log(`Timestamp: ${new Date(ocrItem.timestamp).toLocaleString()}`);
          console.log(`Application: ${ocrItem.appName}`);
          console.log(`Text: "${ocrItem.text.substring(0, 100)}..."`);

          // Update the last timestamp to the newest event we've processed.
          if (new Date(ocrItem.timestamp) > new Date(context.lastTimestamp)) {
            context.lastTimestamp = ocrItem.timestamp;
            updated = true;
          }
        }
      }

      if (updated) {
        await saveContext();
        console.log(`Context saved. New timestamp: ${context.lastTimestamp}`);
      }

    } else {
      console.log("No new events found.");
    }
  } catch (error) {
    console.error("Failed to query Screenpipe:", error);
  }
}

async function main() {
  await loadContext();
  console.log(`Starting polling every ${POLLING_INTERVAL / 1000} seconds.`);
  
  const run = () => {
    pollForNewEvents().catch(console.error);
  };

  run(); // Run immediately
  setInterval(run, POLLING_INTERVAL); // Then run on an interval
}

main();