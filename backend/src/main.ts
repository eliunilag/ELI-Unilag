import "./load-env.js";
import "reflect-metadata";
import { Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module.js";
import { requireEnv } from "./config.js";

async function bootstrap() {
  // Fail fast on missing required settings, with a readable message.
  requireEnv("DATABASE_URL");
  requireEnv("JWT_SECRET");

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Render (and the website's proxy) sit in front of the API.
  app.set("trust proxy", 1);
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  // The website talks to the API through its own /api proxy, so browsers never
  // call this server cross-origin; CORS is limited to the site just in case.
  app.enableCors({ origin: process.env.FRONTEND_ORIGIN ?? false, credentials: true });
  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port, "0.0.0.0");
  Logger.log(`ELi API listening on http://localhost:${port}`, "Bootstrap");
}

void bootstrap();
