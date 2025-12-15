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

The Symbiont is built on a simple yet powerful architecture:

1.  **Ingestion:** A TypeScript client connects to the Screenpipe WebSocket stream to receive real-time data about your on-screen activity.
2.  **Processing:** Raw data is parsed into a structured, canonical `Event` format.
3.  **Storage & Indexing:** Events are stored for chronological recall and their content is indexed into a vector database for semantic search.
4.  **Agent Layer:** An intelligent agent uses this rich, contextual data to understand your needs and take action.

## Getting Started

### Prerequisites

*   [Node.js](https://nodejs.org/) (v18 or higher)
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

### Configuration

Ensure the Screenpipe WebSocket URL is correctly configured in `src/index.ts`. The default is `ws://localhost:3030/`.

```typescript
const SCREENPIPE_URL = 'ws://localhost:3030/';
```

### Running the Application

To start the Symbiont client and begin capturing data:

```bash
pnpm start
```

## Code Example

This is the entry point for the client that connects to the Screenpipe stream.

```typescript
import WebSocket from 'ws';

const SCREENPIPE_URL = 'ws://localhost:3030/';

console.log(`Attempting to connect to Screenpipe at ${SCREENPIPE_URL}`);

const ws = new WebSocket(SCREENPIPE_URL);

ws.on('open', () => {
  console.log('Successfully connected to Screenpipe data stream.');
});

ws.on('message', (data) => {
  console.log('Received data packet:');
  // Assuming the data is a string or buffer, let's print it.
  // We will parse this properly in Phase 2.
  console.log(data.toString());
});

ws.on('error', (error) => {
  console.error('WebSocket Error:', error);
});

ws.on('close', (code, reason) => {
  console.log(`Connection closed. Code: ${code}, Reason: ${reason.toString()}`);
});
```

## Development Plan

The project is being built incrementally. See `GEMINI.md` for the full development plan.

*   [x] **Phase 1: Stream Ingestion**
*   [ ] **Phase 2: Event Parsing & Structuring**
*   [ ] **Phase 3: Chronological Storage**
*   [ ] **Phase 4: Semantic Memory**
*   [ ] **Phase 5: Initial Agent Implementation**

## Contributing

Contributions are welcome! Please feel free to open an issue or submit a pull request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.
