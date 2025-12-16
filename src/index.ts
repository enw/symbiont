import { getMostRecentApp, getLastChromeUrl, createDocWithLastAppInfo } from './agent';

console.log("Initializing Symbiont...");

async function main() {
  // Phase 3 Workflow Demo
  console.log("=".repeat(60));
  console.log("Phase 3 Workflow: Create Doc with Last App Info");
  console.log("=".repeat(60));
  
  const docUrl = await createDocWithLastAppInfo();
  
  if (docUrl) {
    console.log("\n" + "=".repeat(60));
    console.log("✅ Workflow completed successfully!");
    console.log(`📄 Document URL: ${docUrl}`);
    console.log("=".repeat(60));
  } else {
    console.log("\n" + "=".repeat(60));
    console.log("❌ Workflow failed. Check the logs above for details.");
    console.log("=".repeat(60));
  }

  // Original demo code (commented out, but can be enabled for testing)
  /*
  console.log("\nAttempting to determine the most recent application...");
  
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
  */
}

main().catch(console.error);