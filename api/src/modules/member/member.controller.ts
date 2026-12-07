import { Controller, Get, Post, Body, Patch, Param, Delete } from "@nestjs/common";
import { MemberService } from "./member.service.js";
import { CreateMemberDto } from "./dto/create-member.dto.js";
import { UpdateMemberDto } from "./dto/update-member.dto.js";
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Member } from "./entities/member.entity.js";

@Controller("member")
@ApiTags("Members")
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @ApiOperation({ summary: "Create member" })
  @ApiCreatedResponse({ description: "Returns created member", type: Member })
  @Post()
  create(@Body() createMemberDto: CreateMemberDto) {
    return this.memberService.create(createMemberDto);
  }

  @ApiOperation({ summary: "Find all members" })
  @ApiOkResponse({ description: "Returns list of members", type: [Member] })
  @Get()
  findAll() {
    return this.memberService.findAll();
  }

  @ApiOperation({ summary: "Find member by id" })
  @ApiOkResponse({ description: "Returns found member", type: Member })
  @ApiNotFoundResponse({ description: "Member not found" })
  @ApiParam({ name: "id", description: "ID of the member" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.memberService.findOne(+id);
  }

  @ApiOperation({ summary: "Update member by id" })
  @ApiOkResponse({ description: "Returns updated member", type: Member })
  @ApiNotFoundResponse({ description: "Member not found" })
  @ApiParam({ name: "id", description: "ID of the member" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateMemberDto: UpdateMemberDto) {
    return this.memberService.update(+id, updateMemberDto);
  }

  @ApiOperation({ summary: "Remove member by id" })
  @ApiOkResponse({ description: "Returns removed member", type: Member })
  @ApiNotFoundResponse({ description: "Member not found" })
  @ApiParam({ name: "id", description: "ID of the member" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.memberService.remove(+id);
  }
}
