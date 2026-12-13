import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Query,
} from "@nestjs/common";
import { UserService } from "./user.service.js";
import { CreateUserDto } from "./dto/create-user.dto.js";
import { UpdateUserDto } from "./dto/update-user.dto.js";
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { UserResponseDto } from "./dto/user-response.dto.js";
import { PaginationDto } from "../../common/dto/pagination.dto.js";

// TODO(before deploy): all routes are public (no @AuthRequired) — anyone can list/update/delete any user.
// Decide what to keep (e.g. /user/me with userId from token) and close the rest before deploying.
@Controller("user")
@ApiTags("Users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiOperation({ summary: "Create user" })
  @ApiCreatedResponse({ description: "Returns created user", type: UserResponseDto })
  @ApiConflictResponse({ description: "User already exists" })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: "Find all users" })
  @ApiOkResponse({ description: "Returns list of users", type: [UserResponseDto] })
  findAll(@Query() query: PaginationDto) {
    return this.userService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Find user by id" })
  @ApiOkResponse({ description: "Returns found user", type: UserResponseDto })
  @ApiNotFoundResponse({ description: "User not found" })
  @ApiParam({ name: "id", description: "ID of the user" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update user by id" })
  @ApiOkResponse({ description: "Returns updated user", type: UserResponseDto })
  @ApiNotFoundResponse({ description: "User not found" })
  @ApiParam({ name: "id", description: "ID of the user" })
  update(@Param("id", ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Remove user by id" })
  @ApiNoContentResponse({ description: "User removed" })
  @ApiNotFoundResponse({ description: "User not found" })
  @ApiParam({ name: "id", description: "ID of the user" })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }
}
