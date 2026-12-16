import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { McpModule as NestMcpModule } from '@nestjs/mcp';
import { OrderModule } from '../order/order.module';
import { TokenSecurity } from '../../common/security/token.security';
import { McpJwtVerifier } from './mcp-jwt.verifier';
import { OrdersTools } from './orders.tools';
import { UserModule } from '../User/user.module';

@Module({
  imports: [
    OrderModule,
    UserModule,
    NestMcpModule.forRootAsync({
      imports: [ConfigModule, UserModule],
      inject: [ConfigService, TokenSecurity],
      useFactory: (config: ConfigService, tokens: TokenSecurity) => {
        const resource = config.get<string>(
          'MCP_RESOURCE_URL',
          'http://localhost:3000/mcp',
        );
        const issuer = config.get<string>(
          'MCP_AUTHORIZATION_SERVER',
          'http://localhost:3000',
        );
        return {
          name: 'orders-service',
          version: '1.0.0',
          instructions:
            'Use authenticated order tools only for the signed-in account.',
          include: [OrdersMcpModule],
          auth: {
            verifier: new McpJwtVerifier(tokens, config),
            resource,
            authorizationServers: [issuer],
            scopesSupported: ['orders:read', 'orders:write'],
          },
        };
      },
    }),
  ],
  providers: [OrdersTools],
})
export class OrdersMcpModule {}
