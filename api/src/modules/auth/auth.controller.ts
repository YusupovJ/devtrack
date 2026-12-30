import { Body, Controller, Cookies, Delete, Get, HttpCode, HttpStatus, Ip, Post, Res } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { LoginDto } from "./dto/login.dto.js";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
  getSchemaPath,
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
import { VerificationIdResponseDto } from "./dto/verification-id-response.dto.js";
import { VerifyDto } from "./dto/verify.dto.js";
import { ResendOtpDto } from "./dto/resend-otp.dto.js";

@Controller("auth")
@ApiTags("Auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Login",
    description:
      "If email is verified, sets `refreshToken` httpOnly cookie and returns access token. " +
      "Otherwise sends OTP to the email and returns `verificationId`",
  })
  @ApiExtraModels(AccessTokenResponseDto, VerificationIdResponseDto)
  @ApiOkResponse({
    description: "Returns access token if email is verified, else `verificationId`",
    schema: {
      oneOf: [{ $ref: getSchemaPath(AccessTokenResponseDto) }, { $ref: getSchemaPath(VerificationIdResponseDto) }],
    },
    examples: {
      verified: {
        summary: "Email is verified",
        value: { accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
      },
      unverified: {
        summary: "Email is not verified, code sent",
        value: { verificationId: "3f2b8c1e-9a4d-4e7b-8c21-5d6f7a8b9c0d" },
      },
    },
  })
  @ApiBadRequestResponse({ description: "Validation failed, or email or password is wrong" })
  @ApiConflictResponse({ description: "User was verified or changed during login, login again" })
  @ApiTooManyRequestsResponse({ description: "Too many login attempts, or OTP was sent recently" })
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
    @Ip() ip: string,
  ): Promise<AccessTokenResponseDto | VerificationIdResponseDto> {
    const result = await this.authService.login(loginDto, ip);
    if ("verificationId" in result) return result;

    const { accessToken, refreshToken } = result;
    res.cookie("refreshToken", refreshToken, getRefreshCookiesOptions(this.configService));

    return { accessToken };
  }

  @Post("register")
  @ApiOperation({
    summary: "Register",
    description: "Creates unverified user (or overwrites the existing unverified one) and sends OTP to the email",
  })
  @ApiCreatedResponse({ description: "Returns `verificationId`", type: VerificationIdResponseDto })
  @ApiBadRequestResponse({ description: "Validation failed" })
  @ApiConflictResponse({ description: "User already exists" })
  @ApiTooManyRequestsResponse({ description: "OTP was sent recently" })
  register(@Body() registerDto: RegisterDto): Promise<VerificationIdResponseDto> {
    return this.authService.register(registerDto);
  }

  @Post("verify")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Verify email",
    description: "Verifies email by OTP, sets `refreshToken` httpOnly cookie and returns access token",
  })
  @ApiOkResponse({ description: "Returns access token", type: AccessTokenResponseDto })
  @ApiBadRequestResponse({ description: "Validation failed, or OTP is invalid, expired or outdated" })
  @ApiConflictResponse({ description: "User already verified" })
  async verify(
    @Body() verifyDto: VerifyDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AccessTokenResponseDto> {
    const { accessToken, refreshToken } = await this.authService.verify(verifyDto);
    res.cookie("refreshToken", refreshToken, getRefreshCookiesOptions(this.configService));
    return { accessToken };
  }

  @Post("resend-otp")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Resend OTP",
    description: "Sends new OTP and returns new `verificationId`. Previous `verificationId` and OTP stop working",
  })
  @ApiOkResponse({ description: "Returns new `verificationId`", type: VerificationIdResponseDto })
  @ApiBadRequestResponse({ description: "Validation failed" })
  @ApiConflictResponse({ description: "User already verified, or `verificationId` is outdated" })
  @ApiTooManyRequestsResponse({ description: "OTP was sent recently" })
  resendOtp(@Body() resendOtpDto: ResendOtpDto) {
    return this.authService.resendOtp(resendOtpDto);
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
