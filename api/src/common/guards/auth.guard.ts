import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JWTService } from "../modules/jwt/jwt.service.js";
import { AuthRequest } from "../types/index.js";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JWTService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();

    const [type, accessToken] = req.headers.authorization?.split(" ") ?? [];

    if (type !== "Bearer" || !accessToken) {
      throw new UnauthorizedException("Access token not provided");
    }

    const payload = this.jwtService.verifyAccessToken(accessToken);
    if (!payload) {
      throw new UnauthorizedException("Invalid access token");
    }

    req.payload = payload;
    return true;
  }
}
