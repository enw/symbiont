#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import {
  getMostRecentApp,
  getLastChromeUrl,
  getCurrentScreenContent,
  summarizeScreenText,
  searchDocuments,
  findDocumentsByTopic,
  getRecentAppActivity,
  getChromeHistory,
} from './agent.js';

/**
 * MCP Server for Project Symbiont
 * 
 * Exposes Screenpipe agent skills as MCP tools that can be called
 * from Cursor/Claude or other MCP-compatible clients.
 */

const server = new Server(
  {
    name: 'symbiont',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
const tools: Tool[] = [
  {
    name: 'get_most_recent_app',
    description: 'Gets the name of the most recently used application from Screenpipe.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_last_chrome_url',
    description: 'Gets the last URL visited in Google Chrome from Screenpipe.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_current_screen_content',
    description: 'Gets the current text content visible on the screen, including app name, text, and metadata.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'summarize_screen_text',
    description: 'Summarizes the text currently visible on the screen. Returns the current screen content with context.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'search_documents',
    description: 'Searches for documents or content containing the specified search term across Screenpipe history.',
    inputSchema: {
      type: 'object',
      properties: {
        searchTerm: {
          type: 'string',
          description: 'The text to search for',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return (default: 10)',
          default: 10,
        },
        appName: {
          type: 'string',
          description: 'Optional filter by application name',
        },
      },
      required: ['searchTerm'],
    },
  },
  {
    name: 'find_documents_by_topic',
    description: 'Finds documents where the user was writing about a specific topic. Useful for finding past work on a subject.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          description: 'The topic or keyword to search for',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return (default: 5)',
          default: 5,
        },
      },
      required: ['topic'],
    },
  },
  {
    name: 'get_recent_app_activity',
    description: 'Gets recent activity from a specific application within a time period.',
    inputSchema: {
      type: 'object',
      properties: {
        appName: {
          type: 'string',
          description: 'The name of the application to query (e.g., "Google Chrome", "VS Code")',
        },
        hours: {
          type: 'number',
          description: 'Number of hours to look back (default: 1)',
          default: 1,
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return (default: 20)',
          default: 20,
        },
      },
      required: ['appName'],
    },
  },
  {
    name: 'get_chrome_history',
    description: 'Gets all URLs visited in Chrome within a time period.',
    inputSchema: {
      type: 'object',
      properties: {
        hours: {
          type: 'number',
          description: 'Number of hours to look back (default: 24)',
          default: 24,
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return (default: 50)',
          default: 50,
        },
      },
    },
  },
];

// Handle list_tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools,
  };
});

// Handle call_tool request
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'get_most_recent_app': {
        const appName = await getMostRecentApp();
        return {
          content: [
            {
              type: 'text',
              text: appName || 'No recent application found.',
            },
          ],
        };
      }

      case 'get_last_chrome_url': {
        const url = await getLastChromeUrl();
        return {
          content: [
            {
              type: 'text',
              text: url || 'No recent Chrome URL found.',
            },
          ],
        };
      }

      case 'get_current_screen_content': {
        const content = await getCurrentScreenContent();
        if (!content) {
          return {
            content: [
              {
                type: 'text',
                text: 'No screen content found.',
              },
            ],
          };
        }
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(content, null, 2),
            },
          ],
        };
      }

      case 'summarize_screen_text': {
        const summary = await summarizeScreenText();
        return {
          content: [
            {
              type: 'text',
              text: summary || 'Unable to summarize screen text.',
            },
          ],
        };
      }

      case 'search_documents': {
        const searchTerm = args?.searchTerm as string;
        const limit = (args?.limit as number) || 10;
        const appName = args?.appName as string | undefined;

        if (!searchTerm) {
          throw new Error('searchTerm is required');
        }

        const results = await searchDocuments(searchTerm, limit, appName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case 'find_documents_by_topic': {
        const topic = args?.topic as string;
        const limit = (args?.limit as number) || 5;

        if (!topic) {
          throw new Error('topic is required');
        }

        const results = await findDocumentsByTopic(topic, limit);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case 'get_recent_app_activity': {
        const appName = args?.appName as string;
        const hours = (args?.hours as number) || 1;
        const limit = (args?.limit as number) || 20;

        if (!appName) {
          throw new Error('appName is required');
        }

        const results = await getRecentAppActivity(appName, hours, limit);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case 'get_chrome_history': {
        const hours = (args?.hours as number) || 24;
        const limit = (args?.limit as number) || 50;

        const urls = await getChromeHistory(hours, limit);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(urls, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Symbiont MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
