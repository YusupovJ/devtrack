import { Body, Controller, Cookies, Delete, Get, HttpCode, HttpStatus, Post, Res } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { LoginDto } from "./dto/login.dto.js";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { type Response } from "express";
import { getRefreshCookiesOptions } from "../../config/cookie.js";
import { ConfigService } from "@nestjs/config";
import { RegisterDto } from "./dto/register.dto.js";
import { AuthPayload } from "../../common/decorators/auth-payload.decorator.js";
import { type ITokenPayload } from "../../common/types/index.js";
import { AuthRequired } from "../../common/decorators/auth-required.decorator.js";
import { MeResponseDto } from "./dto/me-response.dto.js";
import { AccessTokenResponseDto } from "./dto/access-token-response.dto.js";

@Controller("auth")
@ApiTags("Auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Login", description: "Sets `refreshToken` httpOnly cookie" })
  @ApiOkResponse({ description: "Returns access token", type: AccessTokenResponseDto })
  @ApiBadRequestResponse({ description: "Validation failed" })
  @ApiUnauthorizedResponse({ description: "Email or password is wrong" })
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AccessTokenResponseDto> {
    const { accessToken, refreshToken } = await this.authService.login(loginDto);
    res.cookie("refreshToken", refreshToken, getRefreshCookiesOptions(this.configService));
    return { accessToken };
  }

  @Post("register")
  @ApiOperation({ summary: "Register", description: "Sets `refreshToken` httpOnly cookie" })
  @ApiCreatedResponse({ description: "Returns access token", type: AccessTokenResponseDto })
  @ApiBadRequestResponse({ description: "Validation failed" })
  @ApiConflictResponse({ description: "User already exists" })
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AccessTokenResponseDto> {
    const { accessToken, refreshToken } = await this.authService.register(registerDto);
    res.cookie("refreshToken", refreshToken, getRefreshCookiesOptions(this.configService));
    return { accessToken };
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Refresh tokens",
    description: "Reads `refreshToken` cookie, rotates it and returns new access token",
  })
  @ApiOkResponse({ description: "Returns new access token", type: AccessTokenResponseDto })
  @ApiUnauthorizedResponse({
    description: "Refresh token is missing, invalid, expired or already used, or session not found",
  })
  async refresh(
    @Cookies("refreshToken") refreshToken: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AccessTokenResponseDto> {
    const tokens = await this.authService.refresh(refreshToken);
    res.cookie("refreshToken", tokens.refreshToken, getRefreshCookiesOptions(this.configService));
    return { accessToken: tokens.accessToken };
  }

  @Delete("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Logout", description: "Removes current session and clears `refreshToken` cookie" })
  @ApiNoContentResponse({ description: "Logged out (also when the session was already removed)" })
  @AuthRequired()
  async logout(@Res({ passthrough: true }) res: Response, @AuthPayload() payload: ITokenPayload): Promise<void> {
    res.clearCookie("refreshToken", getRefreshCookiesOptions(this.configService));
    return this.authService.logout(payload);
  }

  @Get("me")
  @ApiOperation({ summary: "Get current user's account" })
  @ApiOkResponse({ description: "Returns user info", type: MeResponseDto })
  @AuthRequired()
  async getMe(@AuthPayload("userId") userId: number): Promise<MeResponseDto> {
    return this.authService.getMe(userId);
  }
}
