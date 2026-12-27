import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { HealthModule } from './app/health/health.module';
import { environmentConfig } from './config/environment.configuration';
import { PrismaModule } from './infrastracture/prisma/prisma.module';
import { RedisModule } from './infrastracture/redis/redis.module';
import { AuthModule } from './app/auth/auth.module';
import { SecurityModule } from './common/security/security.module';
import { DocumentsModule } from './app/documents/docs.module';
import { TagsModule } from './app/tags/tags.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: environmentConfig,
    }),
    PrismaModule,
    RedisModule,
    SecurityModule,
    HealthModule,
    AuthModule,
    DocumentsModule,
    TagsModule,
  ],
})
export class AppModule {}
