import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateUserDto } from "./dto/create-user.dto.js";
import { UpdateUserDto } from "./dto/update-user.dto.js";
import { Repository } from "typeorm";
import { User } from "./entities/user.entity.js";
import { hash, genSalt } from "bcrypt";
import { SALT_ROUNDS } from "../../config/constants.js";
import { InjectRepository } from "@nestjs/typeorm";
import { PaginationDto } from "../../common/dto/pagination.dto.js";
import { paginate } from "../../common/helpers/paginate.js";

@Injectable()
export class UserService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  async create(createUserDto: CreateUserDto) {
    const userExists = await this.userRepo.exists({
      where: { email: createUserDto.email },
    });

    if (userExists) {
      throw new ConflictException("User already exists");
    }

    const passwordHash = await this.hashPassword(createUserDto.password);

    const newUser = this.userRepo.create({
      ...createUserDto,
      password: passwordHash,
    });

    return await this.userRepo.save(newUser);
  }

  async findAll(query: PaginationDto) {
    return paginate(this.userRepo, query, {
      order: { createdAt: "DESC", id: "DESC" },
    });
  }

  async findOne(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.userRepo.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    Object.assign(user, updateUserDto);

    return await this.userRepo.save(user);
  }

  async remove(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    await this.userRepo.softDelete({ id });
  }

  private async hashPassword(password: string) {
    const salt = await genSalt(SALT_ROUNDS);
    return await hash(password, salt);
  }
}
