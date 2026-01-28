import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Config
import databaseConfig from './config/database.config';
import redisConfig from './config/redis.config';
import jwtConfig from './config/jwt.config';
import minioConfig from './config/minio.config';
import elasticsearchConfig from './config/elasticsearch.config';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { BaseDataModule } from './modules/base-data/base-data.module';
import { EntryModule } from './modules/entry/entry.module';
import { VoteModule } from './modules/vote/vote.module';
import { FavoriteModule } from './modules/favorite/favorite.module';
import { CommentModule } from './modules/comment/comment.module';
import { ReportModule } from './modules/report/report.module';
import { AdminModule } from './modules/admin/admin.module';
import { HeritageModule } from './modules/heritage/heritage.module';
import { MediaModule } from './modules/media/media.module';
import { SubscriptionModule } from './modules/subscription/subscription.module';

// Guards
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { ThrottlerGuard } from './common/guards/throttler.guard';
import { ApiVersionGuard } from './common/guards/api-version.guard';

// Entities
import {
  User,
  Region,
  SolarTerm,
  Category,
  Entry,
  EntryRevision,
  Media,
  Vote,
  Favorite,
  Comment,
  CommentLike,
  Notification,
  Report,
  SystemConfig,
  AdminLog,
  Participation,
} from './database/entities';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [databaseConfig, redisConfig, jwtConfig, minioConfig, elasticsearchConfig],
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [{
        ttl: config.get('RATE_LIMIT_TTL') || 60000,
        limit: config.get('RATE_LIMIT_MAX') || 100,
      }],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host'),
        port: configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        entities: [
          User,
          Region,
          SolarTerm,
          Category,
          Entry,
          EntryRevision,
          Media,
          Vote,
          Favorite,
          Comment,
          CommentLike,
          Notification,
          Report,
          SystemConfig,
          AdminLog,
          Participation,
        ],
        synchronize: process.env.NODE_ENV === 'development',
        logging: process.env.NODE_ENV === 'development',
        extra: {
          max: 20,
          min: 5,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 2000,
        },
      }),
      inject: [ConfigService],
    }),
    CacheModule.register({
      isGlobal: true,
      ttl: 300000,
    }),
    AuthModule,
    UserModule,
    BaseDataModule,
    EntryModule,
    VoteModule,
    FavoriteModule,
    CommentModule,
    ReportModule,
    AdminModule,
    HeritageModule,
    MediaModule,
    SubscriptionModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ApiVersionGuard,
    },
  ],
})
export class AppModule {}
