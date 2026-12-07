import { Controller, Get, Post, Body, Patch, Param, Delete } from "@nestjs/common";
import { TagService } from "./tag.service.js";
import { CreateTagDto } from "./dto/create-tag.dto.js";
import { UpdateTagDto } from "./dto/update-tag.dto.js";
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Tag } from "./entities/tag.entity.js";

@Controller("tag")
@ApiTags("Tags")
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @ApiOperation({ summary: "Create tag" })
  @ApiCreatedResponse({ description: "Returns created tag", type: Tag })
  @Post()
  create(@Body() createTagDto: CreateTagDto) {
    return this.tagService.create(createTagDto);
  }

  @ApiOperation({ summary: "Find all tags" })
  @ApiOkResponse({ description: "Returns list of tags", type: [Tag] })
  @Get()
  findAll() {
    return this.tagService.findAll();
  }

  @ApiOperation({ summary: "Find tag by id" })
  @ApiOkResponse({ description: "Returns found tag", type: Tag })
  @ApiNotFoundResponse({ description: "Tag not found" })
  @ApiParam({ name: "id", description: "ID of the tag" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.tagService.findOne(+id);
  }

  @ApiOperation({ summary: "Update tag by id" })
  @ApiOkResponse({ description: "Returns updated tag", type: Tag })
  @ApiNotFoundResponse({ description: "Tag not found" })
  @ApiParam({ name: "id", description: "ID of the tag" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateTagDto: UpdateTagDto) {
    return this.tagService.update(+id, updateTagDto);
  }

  @ApiOperation({ summary: "Remove tag by id" })
  @ApiOkResponse({ description: "Returns removed tag", type: Tag })
  @ApiNotFoundResponse({ description: "Tag not found" })
  @ApiParam({ name: "id", description: "ID of the tag" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.tagService.remove(+id);
  }
}
