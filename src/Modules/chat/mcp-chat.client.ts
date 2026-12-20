
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Client,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';

@Injectable()
export class McpChatClient {
  constructor(private readonly config: ConfigService) {}

  async callTool<T>( // this function is used to call a tool that can be called by the MCP AI model and it takes the name of the tool, the arguments to pass to the tool, and the bearer token to authenticate the request and it returns a promise that resolves to the result of the tool call
    name: string,
    args: Record<string, unknown>,
    bearerToken: string,
  ): Promise<T> {
    return this.executeWithMcpClient(bearerToken, async (client) => {
      const result = await client.callTool({
        name,
        arguments: args,
      });

      if (result.isError) {
        throw new Error(this.getToolError(result));
      }

      return this.readPayload<T>(result);
    });
  }

  async readResource<T>( // this function is used to read a resource from the MCP server and it takes the URI of the resource and the bearer token to authenticate the request and it returns a promise that resolves to the result of the resource read
    uri: string,
    bearerToken: string,
  ): Promise<T> {
    return this.executeWithMcpClient(bearerToken, async (client) => {
      const result = await client.readResource({ uri });

      return this.readPayload<T>(result);
    });
  }

  private async executeWithMcpClient<T>( // this function is used to execute a function with an MCP client and it takes the bearer token to authenticate the request and a function that takes the MCP client as an argument and returns a promise that resolves to the result of the function execution
    bearerToken: string,
    operation: (client: Client) => Promise<T>,
  ): Promise<T> {
    const client = this.createClient();
    const transport = this.createTransport(bearerToken); // transport is a StreamableHTTPClientTransport that is used to send HTTP requests to the MCP server and it is created using the bearer token to authenticate the requests

    try {
      await client.connect(transport); // connect the MCP client to the MCP server using the transport and it returns a promise that resolves when the connection is established

      return await operation(client); // execute the operation function with the MCP client and it returns a promise that resolves to the result of the operation function execution
    } finally {
      await client.close().catch(() => undefined); // close the MCP client connection and it returns a promise that resolves when the connection is closed and catch any errors that occur during the close operation and ignore them
    }
  }

  private createClient(): Client { // this function is used to create a new instance of the MCP client and it returns a new Client object that is used to communicate with the MCP server
    return new Client({
      name: 'orders-chat-api',
      version: '1.0.0',
    });
  }

  private createTransport(
    bearerToken: string,
  ): StreamableHTTPClientTransport {
    const endpoint = this.config.get<string>(
      'MCP_RESOURCE_URL',
      'http://localhost:3000/mcp',
    );

    return new StreamableHTTPClientTransport(new URL(endpoint), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
        },
      },
    });
  }

  private getToolError(result: {
    content: Array<{ type: string; text?: string }>;
  }): string {
    const errorMessage = result.content
      .filter((item) => item.type === 'text')
      .map((item) => item.text)
      .join(' ');

    return errorMessage || 'MCP tool returned an error';
  }

  private readPayload<T>(result: unknown): T {
    if (!result || typeof result !== 'object') {
      return result as T;
    }

    const response = result as {
      structuredContent?: unknown;
      content?: Array<{ text?: string }>;
      contents?: Array<{ text?: string }>;
    };

    if (response.structuredContent !== undefined) {
      return response.structuredContent as T;
    }

    const textContent = (response.content ?? response.contents)?.find(
      (item) => typeof item.text === 'string',
    )?.text;

    if (textContent === undefined) {
      return result as T;
    }

    try {
      return JSON.parse(textContent) as T;
    } catch {
      return textContent as T;
    }
  }
}
