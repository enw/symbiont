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
  createDocWithLastAppInfo,
  navigateBrowser,
  openApplication,
  clickElement,
  typeText,
} from './agent.js';

/**
 * MCP Server for Project Symbiont
 * 
 * Exposes Screenpipe agent skills as MCP tools that can be called
 * from Cursor/Claude or other MCP-compatible clients.
 */

// Helper function for logging (use console.error for MCP servers since stdout is used for protocol)
function log(message: string, data?: any) {
  const timestamp = new Date().toISOString();
  if (data !== undefined) {
    console.error(`[${timestamp}] ${message}`, JSON.stringify(data, null, 2));
  } else {
    console.error(`[${timestamp}] ${message}`);
  }
}

const server = new Server(
  {
    name: 'symbiont',
    version: '1.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Server metadata for better discoverability
const SERVER_INFO = {
  name: 'Symbiont',
  version: '1.1.0',
  description: 'A proactive AI partner that provides comprehensive access to your digital activity via Screenpipe and browser/desktop automation via Terminator. Query your screen activity, search your document history, get insights about app usage, and automate browser interactions and desktop applications.',
  dataSource: 'Screenpipe (for activity queries) + Terminator.js (for browser/desktop automation)',
  capabilities: [
    'Screen Activity Queries: Get most recent app, current screen content, app activity history',
    'Document Search: Search across all Screenpipe history, find documents by topic, filter by app',
    'Browser History: Retrieve Chrome browsing history with timestamps and URLs',
    'Browser Automation (Terminator): Navigate to URLs, click elements, type text, fill forms',
    'Desktop Automation (Terminator): Open applications, interact with UI elements',
    'Workflow Automation: Chain multiple skills together (e.g., create Google Docs with activity summaries)',
  ],
  toolsAvailable: 13,
};

// Define available tools
const tools: Tool[] = [
  {
    name: 'get_most_recent_app',
    description: 'Gets the name of the most recently used application from Screenpipe. Returns the app name that was active most recently based on OCR events captured by Screenpipe.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_last_chrome_url',
    description: 'Gets the last URL visited in Google Chrome from Screenpipe. Returns the most recent browser URL captured by Screenpipe OCR.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_current_screen_content',
    description: 'Gets the current text content visible on the screen, including app name, text, and metadata. Returns the most recent OCR capture from Screenpipe with full text content, timestamp, window name, and browser URL (if applicable).',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'summarize_screen_text',
    description: 'Summarizes the text currently visible on the screen. Returns the current screen content with context. Useful for understanding what the user is currently viewing or working on.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'search_documents',
    description: 'Searches for documents or content containing the specified search term across Screenpipe history. Searches through all OCR-captured text from your screen activity. Can optionally filter by specific application name.',
    inputSchema: {
      type: 'object',
      properties: {
        searchTerm: {
          type: 'string',
          description: 'The text to search for (e.g., "API", "Project Symbiont", "README")',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return (default: 10)',
          default: 10,
        },
        appName: {
          type: 'string',
          description: 'Optional filter by application name (e.g., "Cursor", "Google Chrome", "VS Code")',
        },
      },
      required: ['searchTerm'],
    },
  },
  {
    name: 'find_documents_by_topic',
    description: 'Finds documents where the user was writing about a specific topic. Useful for finding past work on a subject. Searches across all Screenpipe history for content related to the topic.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          description: 'The topic or keyword to search for (e.g., "Project Symbiont", "API integration", "database schema")',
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
    description: 'Gets recent activity from a specific application within a time period. Returns OCR-captured screen content, timestamps, window names, and browser URLs (if applicable) for the specified app.',
    inputSchema: {
      type: 'object',
      properties: {
        appName: {
          type: 'string',
          description: 'The name of the application to query (e.g., "Google Chrome", "Cursor", "VS Code", "Safari")',
        },
        hours: {
          type: 'number',
          description: 'Number of hours to look back (default: 1). Use larger values like 24 for a full day.',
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
    description: 'Gets all unique URLs visited in Chrome within a time period. Returns a deduplicated list of URLs from Screenpipe OCR captures of Chrome browser activity.',
    inputSchema: {
      type: 'object',
      properties: {
        hours: {
          type: 'number',
          description: 'Number of hours to look back (default: 24). Use 1 for last hour, 24 for last day, 168 for last week.',
          default: 24,
        },
        limit: {
          type: 'number',
          description: 'Maximum number of unique URLs to return (default: 50)',
          default: 50,
        },
      },
    },
  },
  {
    name: 'create_doc_with_last_app_info',
    description: 'Browser Automation Workflow (uses Terminator): Automates browser interactions to create a new Google Doc and populate it with activity information. This tool uses Terminator.js to: 1) Automatically open Chrome and navigate to docs.new, 2) Find and interact with UI elements (title field, editor), 3) Set the document title, 4) Type content into the document. The workflow chains multiple skills: finds the most recent app used, finds information about the last document accessed, then uses Terminator browser automation to create and populate a Google Doc with this information. Useful when you need to automate browser tasks or create documents programmatically.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'navigate_browser',
    description: 'Browser Automation (Terminator): Navigates to a URL in a browser. Opens or uses an existing browser window and navigates to the specified URL. Use this when you need to open a website or navigate to a specific page programmatically.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'The URL to navigate to (e.g., "https://docs.new", "https://github.com")',
        },
        browser: {
          type: 'string',
          description: 'Browser name (default: "Chrome"). Options: "Chrome", "Safari", "Firefox", etc.',
          default: 'Chrome',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'open_application',
    description: 'Desktop Automation (Terminator): Opens a desktop application by name. Use this to launch applications like Calculator, Notepad, or any installed app on the system.',
    inputSchema: {
      type: 'object',
      properties: {
        appName: {
          type: 'string',
          description: 'Name of the application to open (e.g., "calc", "notepad", "Safari", "TextEdit")',
        },
      },
      required: ['appName'],
    },
  },
  {
    name: 'click_element',
    description: 'UI Automation (Terminator): Clicks on a UI element using a locator selector. Use this to interact with buttons, links, or any clickable element on the screen. Selectors can use patterns like "name:Button", "role:Button", or "window:Calculator".',
    inputSchema: {
      type: 'object',
      properties: {
        selector: {
          type: 'string',
          description: 'Locator selector to find the element (e.g., "name:Submit", "role:Button", "window:Calculator")',
        },
      },
      required: ['selector'],
    },
  },
  {
    name: 'type_text',
    description: 'UI Automation (Terminator): Types text into a UI element. Use this to fill forms, input fields, or any text-editable element. The element is located using a selector pattern.',
    inputSchema: {
      type: 'object',
      properties: {
        selector: {
          type: 'string',
          description: 'Locator selector for the element (e.g., "name:Edit", "role:Text", "window:Notepad")',
        },
        text: {
          type: 'string',
          description: 'The text to type into the element',
        },
      },
      required: ['selector', 'text'],
    },
  },
];

// Handle list_tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  log('📋 List tools requested');
  return {
    tools,
  };
});

// Handle call_tool request
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  log(`🔧 Tool called: ${name}`, args || {});

  try {
    switch (name) {
      case 'get_most_recent_app': {
        log('📱 Querying Screenpipe for most recent application...');
        const appName = await getMostRecentApp();
        log(`✅ Found most recent app: ${appName || 'None'}`);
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
        log('🌐 Querying Screenpipe for last Chrome URL...');
        const url = await getLastChromeUrl();
        log(`✅ Found last Chrome URL: ${url || 'None'}`);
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
        log('🖥️  Querying Screenpipe for current screen content...');
        const content = await getCurrentScreenContent();
        if (!content) {
          log('⚠️  No screen content found');
          return {
            content: [
              {
                type: 'text',
                text: 'No screen content found.',
              },
            ],
          };
        }
        log(`✅ Retrieved screen content from: ${content.appName}`);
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
        log('📝 Summarizing current screen text...');
        const summary = await summarizeScreenText();
        log(`✅ Screen text summarized (length: ${summary?.length || 0} chars)`);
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

        log(`🔍 Searching Screenpipe for: "${searchTerm}"`, {
          limit,
          appName: appName || 'all apps',
        });
        const results = await searchDocuments(searchTerm, limit, appName);
        log(`✅ Search completed: Found ${results.length} result(s)`);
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

        log(`🔎 Finding documents about topic: "${topic}"`, { limit });
        const results = await findDocumentsByTopic(topic, limit);
        log(`✅ Topic search completed: Found ${results.length} document(s) about "${topic}"`);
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

        log(`📊 Getting recent activity from app: "${appName}"`, {
          hours,
          limit,
        });
        const results = await getRecentAppActivity(appName, hours, limit);
        log(`✅ Retrieved ${results.length} activity event(s) from "${appName}"`);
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

        log(`🌐 Getting Chrome history`, { hours, limit });
        const urls = await getChromeHistory(hours, limit);
        log(`✅ Retrieved ${urls.length} unique URL(s) from Chrome history`);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(urls, null, 2),
            },
          ],
        };
      }

      case 'create_doc_with_last_app_info': {
        log('🚀 Starting Phase 3 workflow: Create doc with last app info...');
        const docUrl = await createDocWithLastAppInfo();
        if (docUrl) {
          log(`✅ Workflow completed. Document created: ${docUrl}`);
          return {
            content: [
              {
                type: 'text',
                text: `Workflow completed successfully!\n\nDocument URL: ${docUrl}\n\nThe browser window will remain open so you can view the created document.`,
              },
            ],
          };
        } else {
          log('❌ Workflow failed');
          return {
            content: [
              {
                type: 'text',
                text: 'Workflow failed. Check the logs for details.',
              },
            ],
            isError: true,
          };
        }
      }

      case 'navigate_browser': {
        const url = args?.url as string;
        const browser = (args?.browser as string) || 'Chrome';

        if (!url) {
          throw new Error('url is required');
        }

        log(`🌐 Navigating browser to: ${url}`, { browser });
        const result = await navigateBrowser(url, browser);
        if (result) {
          log(`✅ Navigation successful`);
          return {
            content: [
              {
                type: 'text',
                text: result,
              },
            ],
          };
        } else {
          log('❌ Navigation failed');
          return {
            content: [
              {
                type: 'text',
                text: `Failed to navigate to ${url}. Check the logs for details.`,
              },
            ],
            isError: true,
          };
        }
      }

      case 'open_application': {
        const appName = args?.appName as string;

        if (!appName) {
          throw new Error('appName is required');
        }

        log(`🚀 Opening application: ${appName}`);
        const result = await openApplication(appName);
        if (result) {
          log(`✅ Application opened successfully`);
          return {
            content: [
              {
                type: 'text',
                text: result,
              },
            ],
          };
        } else {
          log('❌ Failed to open application');
          return {
            content: [
              {
                type: 'text',
                text: `Failed to open ${appName}. Check the logs for details.`,
              },
            ],
            isError: true,
          };
        }
      }

      case 'click_element': {
        const selector = args?.selector as string;

        if (!selector) {
          throw new Error('selector is required');
        }

        log(`🖱️  Clicking element: ${selector}`);
        const result = await clickElement(selector);
        if (result) {
          log(`✅ Element clicked successfully`);
          return {
            content: [
              {
                type: 'text',
                text: result,
              },
            ],
          };
        } else {
          log('❌ Failed to click element');
          return {
            content: [
              {
                type: 'text',
                text: `Failed to click ${selector}. Check the logs for details.`,
              },
            ],
            isError: true,
          };
        }
      }

      case 'type_text': {
        const selector = args?.selector as string;
        const text = args?.text as string;

        if (!selector) {
          throw new Error('selector is required');
        }
        if (!text) {
          throw new Error('text is required');
        }

        log(`⌨️  Typing text into: ${selector}`, { textLength: text.length });
        const result = await typeText(selector, text);
        if (result) {
          log(`✅ Text typed successfully`);
          return {
            content: [
              {
                type: 'text',
                text: result,
              },
            ],
          };
        } else {
          log('❌ Failed to type text');
          return {
            content: [
              {
                type: 'text',
                text: `Failed to type text into ${selector}. Check the logs for details.`,
              },
            ],
            isError: true,
          };
        }
      }

      default:
        log(`❌ Unknown tool: ${name}`);
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    log(`❌ Error in tool "${name}": ${errorMessage}`, error);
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
  log('🚀 Symbiont MCP server started', {
    name: SERVER_INFO.name,
    version: SERVER_INFO.version,
    description: SERVER_INFO.description,
    dataSource: SERVER_INFO.dataSource,
    toolsAvailable: tools.length,
    capabilities: SERVER_INFO.capabilities,
  });
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
