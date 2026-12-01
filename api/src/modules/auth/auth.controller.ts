import { Body, Controller, HttpCode, Post, Res } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { LoginDto } from "./dto/login.dto.js";
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { type Response } from "express";
import { getRefreshCookiesOptions } from "../../config/cookie.js";
import { ConfigService } from "@nestjs/config";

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

  // @Post("register")
  // async register(@Body() registerDto: RegisterDto) {
  //   return this.authService.register(registerDto);
  // }
}
