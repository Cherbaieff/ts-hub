import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Translation Hub')
  .setDescription('Translation hub api to manage translations')
  .setVersion('0.1')
  .build();
