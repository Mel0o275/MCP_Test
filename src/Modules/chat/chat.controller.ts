import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthenticationGuard } from '../../common/guards/authentication/authentication.guard';
import type { AuthenticatedRequest } from '../../common/guards/authentication/authentication.guard';
import { ChatService } from './chat.service';
import { GeminiService } from '../gemini/gemini.service';

@Controller('chat')
@UseGuards(AuthenticationGuard)
export class ChatController {
  constructor(
    private readonly chat: ChatService,
    private readonly gemini: GeminiService,
  ) { }

  @Post()
  post(@Body() body: { message?: unknown }, @Req() request: AuthenticatedRequest) {
    if (typeof body?.message !== 'string') {
      throw new BadRequestException('message must be a string');
    }
    const authorization = request.headers.authorization;
    const bearerToken = authorization?.startsWith('Bearer ')
      ? authorization.slice(7)
      : authorization;
    if (!bearerToken) throw new BadRequestException('Bearer token is required');
    const verifiedUser = request.credentials.user as { _id?: unknown };
    if (
      !request.user?.id ||
      String(verifiedUser?._id ?? '') !== request.user.id
    ) {
      throw new UnauthorizedException('Verified user identity is missing');
    }
    return this.chat.reply(body.message, bearerToken);
  }

  @Post('test-gemini')
  async testGemini(@Body() body: { message?: unknown }) {
    if (typeof body?.message !== 'string') {
      throw new BadRequestException('message must be a string');
    }

    return await this.gemini.generateWithTools(body.message);
  }
}
