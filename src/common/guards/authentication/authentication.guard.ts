import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { TokenSecurity } from '../../security/token.security';
import { AuthenticatedUser } from '../../interfaces/authenticated-user.interface';

export type AuthenticatedRequest = Request & {
  user: AuthenticatedUser;
  credentials: { decoded: unknown; user: unknown };
};

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(private readonly tokens: TokenSecurity) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = req.headers.authorization;
    if (!header)
      throw new UnauthorizedException('Authorization token required');
    const token = header.startsWith('Bearer ') ? header.slice(7) : header;
    const result = await this.tokens.verifyToken(token);
    req.credentials = { decoded: result.decoded, user: result.user };
    req.user = { id: String(result.user._id), email: result.user.email };
    return true;
  }
}
