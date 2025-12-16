# Project Symbiont

![Build Status](https://img.shields.io/badge/build-passing-brightgreen)
![Version](https://img.shields.io/badge/version-0.1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

Project Symbiont is a proactive, personalized AI partner that lives within your digital environment. It observes your screen via Screenpipe, learns your patterns, and understands your context to automate tasks, retrieve information, and augment your cognitive abilities.

## Core Features

*   **Total Contextual Awareness:** The Symbiont knows what application you're in, what you're looking at, and what you're doing, using Screenpipe as its eyes.
*   **The "External Brain":** Every document you've read, website you've visited, and command you've typed becomes part of a searchable, semantic memory.
*   **Proactive Augmentation:** The Symbiont uses its awareness and memory to help, automating repetitive tasks and providing just-in-time suggestions.

## How It Works

The Symbiont operates as a **stateless agent**, treating the user's local Screenpipe database as its single source of truth.

1.  **Core Engine:** The project is architected around an `agent.ts` file which contains the core skills and logic.
2.  **Data Source:** It uses the official `@screenpipe/js` SDK to connect directly to the Screenpipe service.
3.  **On-Demand Queries:** Instead of continuously ingesting and storing data, the agent queries Screenpipe's database on demand to get the specific information it needs to perform a task.
4.  **Entry Point:** The `index.ts` file serves as the main entry point, responsible for calling agent functions to execute tasks.

This stateless approach dramatically simplifies the architecture, allowing for rapid development of new agent capabilities.

## Getting Started

### Prerequisites

*   [Node.js](https://nodejs.js.org/) (v18 or higher)
*   [pnpm](https://pnpm.io/)
*   A running instance of [Screenpipe](https://github.com/mediar-ai/screenpipe).

### Installation

1.  Clone the repository:
    ```bash
    git clone <your-repo-url>
    cd symbiont
    ```
2.  Install dependencies:
    ```bash
    pnpm install
    ```

### Running the Application

To run the agent and execute its current task:

```bash
pnpm start
```

## Code Example

The Symbiont's logic is split between defining agent skills and executing them.

**1. Defining a Skill (`src/agent.ts`)**

This file contains the core functions of the agent. Each function is a "skill" that can be called upon to retrieve information or perform an action.

```typescript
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
```

**2. Executing a Skill (`src/index.ts`)**

This is the main entry point that calls the agent's skills.

```typescript
import { getMostRecentApp } from './agent';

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
}

main().catch(console.error);
```

## MCP Server

Project Symbiont is now available as an **MCP (Model Context Protocol) server**, allowing you to interact with your Screenpipe data directly through Cursor/Claude without building a custom UI.

**Quick Setup:**
1. Build the project: `pnpm run build`
2. Configure Cursor to use the MCP server (see `MCP_SETUP.md` for details)
3. Start asking questions like "What was the last website I visited?" or "Find documents about Project Symbiont"

See `MCP_SETUP.md` for complete setup instructions and available tools.

## Development Plan

The project's focus is on building out agent skills and workflows. See `GEMINI.md` for the full development plan.

*   [x] **Phase 1: Architectural Pivot to Stateless Agent**
*   [x] **Phase 2: Expand Agent Skills** - Added 8 new agent skills and MCP server integration
*   [ ] **Phase 3: Implement Complex Workflows** (e.g., chaining skills together)
*   [ ] **Phase 4: Add a User Interface** (CLI or Web) - *Not needed with MCP integration*

## Contributing


Contributions are welcome! Please feel free to open an issue or submit a pull request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.
