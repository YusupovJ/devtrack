import { BadRequestException, Injectable } from "@nestjs/common";
import { LoginDto } from "./dto/login.dto.js";
import { UserService } from "../user/user.service.js";
import { JWTService } from "../../common/services/jwt.service.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Session } from "./entities/session.entity.js";
import { User } from "../user/entities/user.entity.js";
import bcrypt from "bcrypt";
import { ITokenPayload } from "../../common/types/index.js";
import { RegisterDto } from "./dto/register.dto.js";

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

    if (!user) {
      throw new BadRequestException("Email or password is wrong");
    }

    const comparePassword = await bcrypt.compare(loginDto.password, user.password);

    if (!comparePassword) {
      throw new BadRequestException("Email or password is wrong");
    }

    const session = await this.sessionRepo.save({
      user,
      refreshToken: null,
    });

    const payload: ITokenPayload = {
      sessionId: session.id,
      userId: user.id,
    };

    const accessToken = this.jwtService.signAccessToken(payload);
    const refreshToken = this.jwtService.signRefreshToken(payload);

    await this.sessionRepo.update(session.id, {
      refreshToken,
    });

    return { accessToken, refreshToken };
  }

  async register(register: RegisterDto) {}
}
