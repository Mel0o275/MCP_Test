import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client?: ReturnType<typeof createClient>;
  private connecting?: Promise<ReturnType<typeof createClient>>;

  constructor(private readonly config: ConfigService) {}

  private async getClient(): Promise<ReturnType<typeof createClient>> {
    if (this.client?.isReady) return this.client;
    if (this.connecting) return this.connecting;
    const url = this.config.get<string>('REDIS_URL');
    if (!url)
      throw new Error(
        'REDIS_URL is required for authentication OTP and login throttling',
      );
    const client = createClient({ url });
    client.on('error', () => undefined);
    this.connecting = client
      .connect()
      .then(() => {
        this.client = client;
        return client;
      })
      .catch(async (error) => {
        client.destroy();
        throw error;
      })
      .finally(() => {
        this.connecting = undefined;
      });
    return this.connecting!;
  }

  async set(key: string, value: string, expireSeconds?: number): Promise<void> {
    const client = await this.getClient();
    await client.set(
      key,
      value,
      expireSeconds ? { EX: expireSeconds } : undefined,
    );
  }
  async get(key: string): Promise<string | null> {
    return (await this.getClient()).get(key);
  }
  async deleteKey(key: string | string[]): Promise<number> {
    if (!key || (Array.isArray(key) && key.length === 0)) return 0;
    return (await this.getClient()).del(key);
  }
  async ttl(key: string): Promise<number> {
    return (await this.getClient()).ttl(key);
  }
  async onModuleDestroy() {
    if (this.client?.isOpen) await this.client.quit();
  }
}
