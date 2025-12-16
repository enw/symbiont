# MCP Server Setup

Project Symbiont now exposes its agent skills as an MCP (Model Context Protocol) server, allowing you to interact with Screenpipe data through Cursor/Claude without building a custom UI.

## Installation

1. Install dependencies:
```bash
pnpm install
```

2. Build the project:
```bash
pnpm run build
# or
tsc
```

## Configuring Cursor/Claude

Add the Symbiont MCP server to your Cursor MCP configuration. The configuration file location depends on your system:

- **macOS**: `~/Library/Application Support/Cursor/User/globalStorage/rooveterinaryinc.roo-cline/settings/cline_mcp_settings.json`
- **Windows**: `%APPDATA%\Cursor\User\globalStorage\rooveterinaryinc.roo-cline\settings\cline_mcp_settings.json`
- **Linux**: `~/.config/Cursor/User/globalStorage/rooveterinaryinc.roo-cline/settings/cline_mcp_settings.json`

Add this configuration:

```json
{
  "mcpServers": {
    "symbiont": {
      "command": "node",
      "args": ["/absolute/path/to/symbiont/dist/mcp-server.js"],
      "env": {}
    }
  }
}
```

Replace `/absolute/path/to/symbiont` with the actual path to your project directory.

## Available Tools

Once configured, you can use these tools in Cursor/Claude:

### `get_most_recent_app`
Gets the name of the most recently used application.

### `get_last_chrome_url`
Gets the last URL visited in Google Chrome.

### `get_current_screen_content`
Gets the current text content visible on the screen, including app name, text, and metadata.

### `summarize_screen_text`
Summarizes the text currently visible on the screen.

### `search_documents`
Searches for documents or content containing a search term.

**Parameters:**
- `searchTerm` (required): The text to search for
- `limit` (optional): Maximum number of results (default: 10)
- `appName` (optional): Filter by application name

### `find_documents_by_topic`
Finds documents where you were writing about a specific topic.

**Parameters:**
- `topic` (required): The topic or keyword to search for
- `limit` (optional): Maximum number of results (default: 5)

### `get_recent_app_activity`
Gets recent activity from a specific application.

**Parameters:**
- `appName` (required): The name of the application (e.g., "Google Chrome", "VS Code")
- `hours` (optional): Number of hours to look back (default: 1)
- `limit` (optional): Maximum number of results (default: 20)

### `get_chrome_history`
Gets all URLs visited in Chrome within a time period.

**Parameters:**
- `hours` (optional): Number of hours to look back (default: 24)
- `limit` (optional): Maximum number of results (default: 50)

## Usage Examples

Once configured, you can ask Cursor/Claude questions like:

- "What was the last website I visited in Chrome?"
- "What's currently on my screen?"
- "Find documents where I was writing about Project Symbiont"
- "What apps have I been using recently?"
- "Search for any mentions of 'API' in my recent activity"

The MCP server will automatically call the appropriate tools to answer your questions.

## Troubleshooting

1. **Server not found**: Make sure you've built the project (`pnpm run build` or `tsc`) and the path in your MCP config is correct.

2. **Screenpipe connection errors**: Ensure Screenpipe is running and accessible. The MCP server uses the same `@screenpipe/js` SDK as the main agent.

3. **Permission errors**: Make sure the path to `mcp-server.js` is absolute and the file has execute permissions.

## Development

To test the MCP server manually:

```bash
pnpm run mcp
```

The server communicates via stdio, so it's designed to be run by MCP clients like Cursor.
