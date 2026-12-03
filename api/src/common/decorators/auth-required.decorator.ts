import { applyDecorators, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../guards/auth.guard.js";
import { ApiBearerAuth } from "@nestjs/swagger";

export const AuthRequired = () => applyDecorators(ApiBearerAuth("access-token"), UseGuards(AuthGuard));
