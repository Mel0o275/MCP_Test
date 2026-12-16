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
      const resource = this.config.get<string>(
        'MCP_RESOURCE_URL',
        'http://localhost:3000/mcp',
      );

      // const expiresAt = verified.verifiedPayload.exp;
      // if (
      //   typeof expiresAt !== 'number' ||
      //   expiresAt <= Math.floor(Date.now() / 1000)
      // ) {
      //   return null;
      // }

      return {
        token,
        clientId: 'orders-api-client',
        scopes: ['orders:read', 'orders:write'],
        expiresAt: verified.verifiedPayload.exp,
        resource: new URL(resource),
        extra: { userId: String(verified.user._id) },
      };
    } catch {
      throw new UnauthorizedException('Invalid or expired bearer token');
    }
  }
}
