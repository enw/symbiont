import { getMostRecentApp, getLastChromeUrl } from './agent';

console.log("Initializing Symbiont...");

async function main() {
  console.log("Attempting to determine the most recent application...");
  
  const appName = await getMostRecentApp();

  if (appName) {
    console.log("\n--- Result ---");
    console.log(`The last application you were using was: ${appName}`);
  } else {
    console.log("\nCould not determine the most recent application.");
  }

  console.log("\nAttempting to determine the last Chrome URL...");
  const chromeUrl = await getLastChromeUrl();

  if (chromeUrl) {
    console.log("\n--- Result ---");
    console.log(`The last URL you visited in Chrome was: ${chromeUrl}`);
  } else {
    console.log("\nCould not determine the last Chrome URL.");
  }
}

main().catch(console.error);