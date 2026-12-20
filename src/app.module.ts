import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthenticationModule } from './Modules/Authentication/authentication.module';
import { OrderModule } from './Modules/order/order.module';
import { OrdersMcpModule } from './Modules/mcp/mcp.module';
import { ChatModule } from './Modules/chat/chat.module';
import { GeminiModule } from './Modules/gemini/gemini.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(
      process.env.DB_URI ?? 'mongodb://127.0.0.1:27017/mcp_test',
    ),
    AuthenticationModule,
    OrderModule,
    OrdersMcpModule,
    ChatModule,
    GeminiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
