import './env';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function main() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: [...(process.env.CORS_ORIGINS ?? '').split(',').filter(Boolean), 'https://localhost', 'capacitor://localhost'] });
  await app.listen(process.env.PORT ?? 4000);
}
void main();
