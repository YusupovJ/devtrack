import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { LoginDto } from "./dto/login.dto.js";
import { UserService } from "../user/user.service.js";
import { JWTService } from "../../common/modules/jwt/jwt.service.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Session } from "./entities/session.entity.js";
import { User } from "../user/entities/user.entity.js";
import bcrypt from "bcrypt";
import { type ITokenPayload } from "../../common/types/index.js";
import { RegisterDto } from "./dto/register.dto.js";
import { randomUUID } from "crypto";
import { OtpService } from "../otp/otp.service.js";
import { EmailService } from "../email/email.service.js";
import { VerifyDto } from "./dto/verify.dto.js";
import { ResendOtpDto } from "./dto/resend-otp.dto.js";
import { AuthStore } from "./auth.store.js";
import { LOGIN_ATTEMPTS_DELAY_IN_SECONDS, LOGIN_SOFT_ATTEMPTS, LOGIN_STRICT_ATTEMPTS } from "../../config/constants.js";

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JWTService,
    private otpService: OtpService,
    private emailService: EmailService,
    private authStore: AuthStore,
    @InjectRepository(Session) private sessionRepo: Repository<Session>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async login(loginDto: LoginDto, ip: string) {
    const softAttempts = await this.authStore.softIncrementAttempts(ip, LOGIN_ATTEMPTS_DELAY_IN_SECONDS);
    const strictAttempts = await this.authStore.strictIncrementAttempts(
      ip,
      loginDto.email,
      LOGIN_ATTEMPTS_DELAY_IN_SECONDS,
    );

    if (softAttempts > LOGIN_SOFT_ATTEMPTS || strictAttempts > LOGIN_STRICT_ATTEMPTS) {
      throw new HttpException("Too many request, repeat after some time", HttpStatus.TOO_MANY_REQUESTS);
    }

    const user = await this.userRepo.findOne({
      where: { email: loginDto.email },
      select: { id: true, password: true, email: true, isVerified: true },
    });
    const comparePassword = await bcrypt.compare(loginDto.password, user?.password || "");

    if (!user || !comparePassword) {
      throw new BadRequestException("Email or password is wrong");
    }

    await this.authStore.delStrictIncrementAttempts(ip, loginDto.email);

    if (user.isVerified) return this.createSession(user.id);

    const { id, otp } = await this.otpService.issue(user.email);

    const { affected } = await this.userRepo.update(
      { id: user.id, isVerified: false, password: user.password },
      { verificationId: id },
    );

    if (!affected) throw new ConflictException("Account was changed, please log in again");

    await this.emailService.sendOtp(user.email, otp);

    return { verificationId: id };
  }

  async register(registerDto: RegisterDto) {
    const user = await this.userRepo.findOne({
      where: { email: registerDto.email },
    });

    if (user && user.isVerified) {
      throw new ConflictException("User already exists");
    }

    const { id, otp } = await this.otpService.issue(registerDto.email);

    const userData = {
      ...registerDto,
      password: await this.userService.hashPassword(registerDto.password),
      verificationId: id,
    };

    // If we have unverified user then rewrite it's data, else create a new one
    if (user && !user.isVerified) {
      const { affected } = await this.userRepo.update({ id: user.id, isVerified: false }, userData);
      if (!affected) throw new ConflictException("User already exists");
    } else {
      const newUser = this.userRepo.create(userData);
      await this.userRepo.save(newUser);
    }

    await this.emailService.sendOtp(registerDto.email, otp);

    return { verificationId: id };
  }

  async verify({ otp, verificationId }: VerifyDto) {
    const { email } = await this.otpService.verify(verificationId, otp);

    const user = await this.userRepo.findOne({
      where: { email, isVerified: false },
      select: { id: true },
    });

    if (!user) {
      throw new ConflictException("User already verified");
    }

    const { affected } = await this.userRepo.update(
      {
        id: user.id,
        isVerified: false,
        verificationId,
      },
      {
        isVerified: true,
        verificationId: null,
      },
    );

    if (!affected) {
      throw new BadRequestException("Verification failed");
    }

    return await this.createSession(user.id);
  }

  async resendOtp({ verificationId }: ResendOtpDto) {
    const user = await this.userRepo.findOne({
      where: { verificationId, isVerified: false },
      select: { id: true, email: true, verificationId: true },
    });

    if (!user) {
      throw new ConflictException("Verification is no longer valid, please log in again");
    }

    const { id, otp } = await this.otpService.issue(user.email);

    const { affected } = await this.userRepo.update(
      { id: user.id, verificationId, isVerified: false },
      { verificationId: id },
    );

    if (!affected) {
      throw new ConflictException("Verification is no longer valid, please log in again");
    }

    await this.emailService.sendOtp(user.email, otp);

    return { verificationId: id };
  }

  async refresh(refreshToken: string) {
    const payload = this.jwtService.verifyRefreshToken(refreshToken);

    if (!payload) {
      throw new UnauthorizedException("Refresh token is invalid or expired");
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
      throw new UnauthorizedException("Session not found");
    }

    const compareRefreshTokens = this.jwtService.compareRefreshToken(refreshToken, session.refreshToken);

    if (!compareRefreshTokens) {
      await this.sessionRepo.delete(session.id);
      throw new UnauthorizedException("Refresh token has already been used");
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
    await this.sessionRepo.delete({ id: payload.sessionId });
  }

  async getMe(userId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    return user;
  }

  private async createSession(userId: number) {
    const sessionId = randomUUID();

    const payload: ITokenPayload = {
      sessionId,
      userId,
    };

    const accessToken = this.jwtService.signAccessToken(payload);
    const refreshToken = this.jwtService.signRefreshToken(payload);

    const hashedRefreshToken = this.jwtService.hashRefreshToken(refreshToken);

    await this.sessionRepo.save({
      id: sessionId,
      user: { id: userId },
      refreshToken: hashedRefreshToken,
    });

    return { accessToken, refreshToken };
  }
}
