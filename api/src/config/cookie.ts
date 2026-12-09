import { type CookieOptions } from "express";
import "dotenv/config";
import { ConfigService } from "@nestjs/config";
import { REFRESH_EXPIRES_IN_SECONDS } from "./constants.js";

export const getRefreshCookiesOptions = (configService: ConfigService): CookieOptions => {
  const isDev = configService.get<string>("nodeEnv") === "dev";
  return {
    httpOnly: true,
    secure: !isDev,
    sameSite: "lax",
    path: "/auth/refresh",
    maxAge: REFRESH_EXPIRES_IN_SECONDS * 1000,
  };
};
