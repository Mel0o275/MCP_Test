import { Module } from '@nestjs/common';
import { AuthenticationGuard } from '../../common/guards/authentication/authentication.guard';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { McpChatClient } from './mcp-chat.client';
import { UserModule } from '../User/user.module';
import { GeminiModule } from '../gemini/gemini.module';

@Module({
  imports: [UserModule, GeminiModule],
  controllers: [ChatController],
  providers: [ChatService, McpChatClient, AuthenticationGuard],
})
export class ChatModule {}
