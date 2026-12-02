import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { validateEnvSchema } from './config/env.schema';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './prisma/prisma.module';
import { ProjectsModule } from './projects/projects.module';
import { ProjectsService } from './projects/projects.service';
import { TranslationFilesModule } from './translation-files/translation-files.module';
import { TranslationKeysModule } from './translation-keys/translation-key.module';
import { TranslationValuesModule } from './translation-values/translation-values.module';
import { TranslationJsonModule } from './translation-json/translation-json.module';
import { PublicationModule } from './publication/publication.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvSchema }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: 'info',
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            singleLine: false,
            translateTime: 'SYS:standard',
          },
        },
        redact: ['req.headers.authorization', 'req.headers.cookie', 'req.body'],
      },
    }),
    PrismaModule,
    ProjectsModule,
    TranslationFilesModule,
    TranslationKeysModule,
    TranslationValuesModule,
    TranslationJsonModule,
    PublicationModule,
  ],
  controllers: [AppController],
  providers: [AppService, ProjectsService],
})
export class AppModule {}
