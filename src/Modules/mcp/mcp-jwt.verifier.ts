import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AuthInfo } from '@modelcontextprotocol/server';
import type { McpTokenVerifier } from '@nestjs/mcp';
import { TokenSecurity } from '../../common/security/token.security';
import { TokenTypeEnum } from '../../common/enum/user.enum';

@Injectable()
export class McpJwtVerifier implements McpTokenVerifier {
  constructor(
    private readonly tokens: TokenSecurity,
    private readonly config: ConfigService,
  ) {}

  async verifyAccessToken(token: string): Promise<AuthInfo | null> {
    try {
      const verified = await this.tokens.verifyToken(
        token,
        TokenTypeEnum.TOKEN,
      );
      const resource = this.config.get<string>( // resource URL used to validate the token's audience and issuer
        'MCP_RESOURCE_URL',
        'http://localhost:3000/mcp', // Default value if not set in environment variables
      );

      return {
        token,
        clientId: 'orders-api-client', // client ID used to validate the token's audience but the different between it and the resource URL is that the client ID is used to validate the token's audience while the resource URL is used to validate the token's audience and issuer
        scopes: ['orders:read', 'orders:write'], // scopes used to validate the token's scopes which are the permissions granted to the token
        expiresAt: verified.verifiedPayload.exp,
        resource: new URL(resource), // resource URL used to validate the token's audience and issuer
        extra: { userId: String(verified.user._id) },
      };
    } catch {
      throw new UnauthorizedException('Invalid or expired bearer token');
    }
  }
}
