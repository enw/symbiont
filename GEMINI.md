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

The project will be built incrementally, based on a series of foundational steps:

1.  **Phase 1: Stream Ingestion:**
    *   **Goal:** Establish a reliable connection to the Screenpipe data stream.
    *   **Task:** Create a TypeScript client to connect to the Screenpipe endpoint and capture the raw, real-time event data.

2.  **Phase 2: Event Parsing & Structuring:**
    *   **Goal:** Convert the raw data stream into a clean, canonical format.
    *   **Task:** Develop a parser that transforms raw Screenpipe data into structured `Event` objects (e.g., `{ timestamp, app, windowTitle, content, userAction }`).

3.  **Phase 3: Chronological Storage:**
    *   **Goal:** Store the structured events for historical recall.
    *   **Task:** Integrate a database (e.g., Valkey, Redis) to store the event stream, allowing for time-based queries.

4.  **Phase 4: Semantic Memory (The "External Brain"):**
    *   **Goal:** Make the user's history searchable by meaning, not just keywords.
    *   **Task:** Implement a vector embedding pipeline. Textual content from events will be converted into vectors and stored in a vector database (e.g., FAISS, ChromaDB) for semantic search.

5.  **Phase 5: Initial Agent Implementation:**
    *   **Goal:** Build the first useful agent capability on top of the data platform.
    *   **Task:** Create a simple query interface that allows the user to ask natural language questions about their recent computer activity (e.g., "What was I working on in VS Code an hour ago?").
