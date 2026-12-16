import jwt, { SignOptions } from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RoleEnum, TokenTypeEnum } from '../enum/user.enum';
import { UserRepo } from '../repo/user.repo';

interface TokenPayload {
  _id: string;
  iat?: number;
  exp?: number;
  aud?: string;
  jti?: string;
}
export interface TokenResult {
  token: string;
  refreshToken: string;
}

@Injectable()
export class TokenSecurity {
  constructor(
    private readonly userRepo: UserRepo,
    private readonly config: ConfigService,
  ) {}

  generateToken(
    payload: object,
    secretKey: string,
    options?: SignOptions,
  ): string {
    return jwt.sign(payload, secretKey, options);
  }

  getTokenSignature(role: RoleEnum) {
    const userSignature = this.config.get<string>('USER_TOKEN_SECRET_KEY');
    const userRefreshSignature = this.config.get<string>(
      'REFRESH_USER_TOKEN_SECRET_KEY',
    );
    const systemSignature = this.config.get<string>('SYSTEM_TOKEN_SECRET_KEY');
    const systemRefreshSignature = this.config.get<string>(
      'REFRESH_SYSTEM_TOKEN_SECRET_KEY',
    );

    if (role === RoleEnum.ADMIN) {
      if (!systemSignature || !systemRefreshSignature) {
        throw new Error('Admin token secrets are not configured');
      }
      return {
        signture: systemSignature,
        refreshsSignture: systemRefreshSignature,
        audience: RoleEnum.ADMIN,
      };
    }
    if (!userSignature || !userRefreshSignature) {
      throw new Error('User token secrets are not configured');
    }
    return {
      signture: userSignature,
      refreshsSignture: userRefreshSignature,
      audience: RoleEnum.USER,
    };
  }

  createLoginCredentials(user: {
    _id: string;
    role: RoleEnum;
  }): TokenResult {
    const { signture, refreshsSignture, audience } = this.getTokenSignature(
      user.role,
    );
    const jwtId = randomUUID();

    const token = this.generateToken({ _id: user._id }, signture, {
      expiresIn: '30m',
      audience: JSON.stringify({
        tokenType: TokenTypeEnum.TOKEN,
        role: audience,
      }),
      jwtid: jwtId,
    });
    const refreshToken = this.generateToken(
      { _id: user._id },
      refreshsSignture,
      {
        expiresIn: '1y',
        audience: JSON.stringify({
          tokenType: TokenTypeEnum.REFRESH,
          role: audience,
        }),
        jwtid: jwtId,
      },
    );
    return { token, refreshToken };
  }

  async verifyToken(
    token: string,
    tokenType: TokenTypeEnum = TokenTypeEnum.TOKEN,
  ) {
    let decodedRaw: TokenPayload | null;
    try {
      decodedRaw = jwt.decode(token) as TokenPayload | null;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
    if (!decodedRaw || typeof decodedRaw.aud !== 'string') {
      throw new UnauthorizedException('Invalid token');
    }

    let claims: { tokenType: TokenTypeEnum; role: RoleEnum };
    try {
      claims = JSON.parse(decodedRaw.aud) as {
        tokenType: TokenTypeEnum;
        role: RoleEnum;
      };
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
    if (
      claims.tokenType !== tokenType ||
      ![RoleEnum.USER, RoleEnum.ADMIN].includes(claims.role)
    ) {
      throw new UnauthorizedException('Invalid token type or role');
    }

    const { signture, refreshsSignture } = this.getTokenSignature(claims.role);
    const secret =
      tokenType === TokenTypeEnum.REFRESH ? refreshsSignture : signture;

    let verifiedPayload: TokenPayload;
    try {
      verifiedPayload = jwt.verify(token, secret) as TokenPayload;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const user = await this.userRepo.findById(verifiedPayload._id);
    if (!user) throw new UnauthorizedException('User not registered');
    if (
      user.changeCredentialsTime &&
      user.changeCredentialsTime.getTime() > (verifiedPayload.iat || 0) * 1000
    ) {
      throw new UnauthorizedException(
        'Token has been invalidated due to credential change',
      );
    }
    return {
      tokenType,
      audience: claims.role,
      verifiedPayload,
      user,
      decoded: decodedRaw,
    };
  }
}
