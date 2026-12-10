import { applyDecorators, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../guards/auth.guard.js";
import { ApiBearerAuth, ApiUnauthorizedResponse } from "@nestjs/swagger";

export const AuthRequired = () =>
  applyDecorators(
    ApiBearerAuth("access-token"),
    ApiUnauthorizedResponse({ description: "Access token is missing, invalid or expired, or user no longer exists" }),
    UseGuards(AuthGuard),
  );
