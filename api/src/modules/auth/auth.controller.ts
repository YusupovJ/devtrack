import { Body, Controller, Cookies, Delete, Get, HttpCode, Post, Res } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { LoginDto } from "./dto/login.dto.js";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { type Response } from "express";
import { getRefreshCookiesOptions } from "../../config/cookie.js";
import { ConfigService } from "@nestjs/config";
import { RegisterDto } from "./dto/register.dto.js";
import { AuthPayload } from "../../common/decorators/auth-payload.decorator.js";
import { type ITokenPayload } from "../../common/types/index.js";
import { AuthRequired } from "../../common/decorators/auth-required.decorator.js";
import { User } from "../user/entities/user.entity.js";

@Controller("auth")
@ApiTags("Auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post("login")
  @HttpCode(200)
  @ApiOperation({ summary: "Login" })
  @ApiOkResponse({ description: "Returns access token", example: { accessToken: "string" } })
  @ApiBadRequestResponse({ description: "Email or password is wrong" })
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { accessToken, refreshToken } = await this.authService.login(loginDto);
    res.cookie("refreshToken", refreshToken, getRefreshCookiesOptions(this.configService));
    return { accessToken };
  }

  @Post("register")
  @ApiOperation({ summary: "Register" })
  @ApiCreatedResponse({ description: "Returns access token", example: { accessToken: "string" } })
  @ApiConflictResponse({ description: "User already exists" })
  async register(@Body() registerDto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const { accessToken, refreshToken } = await this.authService.register(registerDto);
    res.cookie("refreshToken", refreshToken, getRefreshCookiesOptions(this.configService));
    return { accessToken };
  }

  @Post("refresh")
  @HttpCode(200)
  @ApiOperation({ summary: "Refresh token" })
  @ApiOkResponse({ description: "Updates tokens", example: { accessToken: "string" } })
  @ApiBadRequestResponse({ description: "Wrong or invalid refresh token" })
  @ApiNotFoundResponse({ description: "Session not found" })
  async refresh(@Cookies("refreshToken") refreshToken: string, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.authService.refresh(refreshToken);
    res.cookie("refreshToken", tokens.refreshToken, getRefreshCookiesOptions(this.configService));
    return { accessToken: tokens.accessToken };
  }

  @Delete("logout")
  @ApiOperation({ summary: "Logout account" })
  @ApiOkResponse({ description: "Logout the account", example: { success: true } })
  @ApiNotFoundResponse({ description: "Session not found" })
  @AuthRequired()
  async logout(@Res({ passthrough: true }) res: Response, @AuthPayload() payload: ITokenPayload) {
    res.clearCookie("refreshToken", getRefreshCookiesOptions(this.configService));
    return this.authService.logout(payload);
  }

  @Get("me")
  @ApiOperation({ summary: "Get user's account" })
  @ApiOkResponse({ description: "Returns user info", type: User })
  @ApiNotFoundResponse({ description: "User not found" })
  @AuthRequired()
  async getMe(@AuthPayload("userId") userId: number) {
    return this.authService.getMe(userId);
  }
}
