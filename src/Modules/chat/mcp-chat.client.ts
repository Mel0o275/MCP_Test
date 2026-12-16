
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Client,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';

@Injectable()
export class McpChatClient {
  constructor(private readonly config: ConfigService) {}

  async callTool<T>(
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

  async readResource<T>(
    uri: string,
    bearerToken: string,
  ): Promise<T> {
    return this.executeWithMcpClient(bearerToken, async (client) => {
      const result = await client.readResource({ uri });

      return this.readPayload<T>(result);
    });
  }

  private async executeWithMcpClient<T>(
    bearerToken: string,
    operation: (client: Client) => Promise<T>,
  ): Promise<T> {
    const client = this.createClient();
    const transport = this.createTransport(bearerToken);

    try {
      await client.connect(transport);

      return await operation(client);
    } finally {
      await client.close().catch(() => undefined);
    }
  }

  private createClient(): Client {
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
