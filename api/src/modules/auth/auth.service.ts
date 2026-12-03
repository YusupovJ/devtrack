import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { LoginDto } from "./dto/login.dto.js";
import { UserService } from "../user/user.service.js";
import { JWTService } from "../../common/services/jwt.service.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Session } from "./entities/session.entity.js";
import { User } from "../user/entities/user.entity.js";
import bcrypt from "bcrypt";
import { type ITokenPayload } from "../../common/types/index.js";
import { RegisterDto } from "./dto/register.dto.js";
import { randomUUID } from "crypto";

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JWTService,
    @InjectRepository(Session) private sessionRepo: Repository<Session>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.userRepo.findOne({
      where: { email: loginDto.email },
      select: { id: true, password: true },
    });
    const comparePassword = await bcrypt.compare(loginDto.password, user?.password || "");

    if (!user || !comparePassword) {
      throw new BadRequestException("Email or password is wrong");
    }

    return this.createSession(user);
  }

  async register(registerDto: RegisterDto) {
    const user = await this.userService.create(registerDto);
    return this.createSession(user);
  }

  async refresh(refreshToken: string) {
    const payload = this.jwtService.verifyRefreshToken(refreshToken);

    if (!payload) {
      throw new BadRequestException("Refresh token invalid");
    }

    const session = await this.sessionRepo.findOne({
      where: {
        id: payload.sessionId,
        user: { id: payload.userId },
      },
      select: {
        id: true,
        refreshToken: true,
      },
    });

    if (!session?.refreshToken) {
      throw new NotFoundException("Session not found");
    }

    const compareRefreshTokens = this.jwtService.compareRefreshToken(refreshToken, session.refreshToken);

    if (!compareRefreshTokens) {
      await this.sessionRepo.delete(session.id);
      throw new BadRequestException("Wrong refresh token");
    }

    const accessToken = this.jwtService.signAccessToken(payload);
    const newRefreshToken = this.jwtService.signRefreshToken(payload);

    const hashedRefreshToken = this.jwtService.hashRefreshToken(newRefreshToken);

    await this.sessionRepo.update(session.id, {
      refreshToken: hashedRefreshToken,
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(payload: ITokenPayload) {
    const session = await this.sessionRepo.findOne({
      where: {
        id: payload.sessionId,
        user: { id: payload.userId },
      },
    });

    if (!session) {
      throw new NotFoundException("Session not found");
    }

    await this.sessionRepo.delete(session.id);

    return { success: true };
  }

  async getMe(userId: number) {
    return this.userService.findOne(userId);
  }

  private async createSession(user: User) {
    const sessionId = randomUUID();

    const payload: ITokenPayload = {
      sessionId,
      userId: user.id,
    };

    const accessToken = this.jwtService.signAccessToken(payload);
    const refreshToken = this.jwtService.signRefreshToken(payload);
    const hashedRefreshToken = this.jwtService.hashRefreshToken(refreshToken);

    await this.sessionRepo.save({
      id: sessionId,
      user,
      refreshToken: hashedRefreshToken,
    });

    return { accessToken, refreshToken };
  }
}
