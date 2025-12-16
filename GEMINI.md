# Project Symbiont

## Vision

Project Symbiont is a proactive, personalized AI partner designed to operate within a user's digital environment. It will leverage the **Screenpipe** platform to observe, learn, and anticipate user needs.

The goal is to transform the computer from a set of passive tools into a symbiotic extension of the user's mind. The Symbiont will:

1.  **Maintain Contextual Awareness:** Understand the user's current application, on-screen content, and actions.
2.  **Build an "External Brain":** Create a searchable, semantic memory of all user activity, making past information instantly accessible.
3.  **Provide Proactive Augmentation:** Automate tedious tasks, suggest relevant actions, and provide just-in-time information to enhance focus and efficiency.

## Tech Stack

This project will be developed using **TypeScript** and will run on the **Node.js** runtime. This provides a robust, typed foundation suitable for building a complex, event-driven application.

## Development Plan

The project has pivoted to a **stateless architecture** that queries the Screenpipe database on demand. Our development focus is now on building agent skills and workflows.

1.  **Phase 1: Architectural Pivot (Complete)**
    *   **Goal:** Simplify the architecture to be stateless.
    *   **Task:** Refactor the codebase to remove polling/ingestion logic and use the `@screenpipe/js` SDK to query data directly from the Screenpipe service.

2.  **Phase 2: Expand Agent Skills (Complete)**
    *   **Goal:** Broaden the agent's capabilities.
    *   **Task:** Implement new functions in `agent.ts` that can answer more complex questions or perform actions.
    *   **Completed:**
        *   ✅ Implemented `getCurrentScreenContent()` - Gets current screen text and metadata
        *   ✅ Implemented `summarizeScreenText()` - Summarizes text on screen
        *   ✅ Implemented `searchDocuments()` - Search for content across Screenpipe history
        *   ✅ Implemented `findDocumentsByTopic()` - Find documents by topic/keyword
        *   ✅ Implemented `getRecentAppActivity()` - Get activity from specific apps
        *   ✅ Implemented `getChromeHistory()` - Get Chrome browsing history
        *   ✅ **MCP Server Integration** - Exposed all agent skills as MCP tools for Cursor/Claude integration
        *   ✅ No UI needed - Dialog interface provided by MCP client (Cursor/Claude)

3.  **Phase 3: Implement Complex Workflows**
    *   **Goal:** Enable the agent to perform multi-step tasks.
    *   **Task:** Develop a system for chaining agent skills together. For example, finding a piece of information and then using it to fill out a form.

4.  **Phase 4: Add a User Interface**
    *   **Goal:** Create a more interactive way to use the agent.
    *   **Task:** Design and build a user interface, either as an interactive Command-Line Interface (CLI) or a simple web dashboard.
