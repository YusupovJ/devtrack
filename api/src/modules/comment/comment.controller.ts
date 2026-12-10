import { Controller, Get, Post, Body, Patch, Param, Delete } from "@nestjs/common";
import { CommentService } from "./comment.service.js";
import { CreateCommentDto } from "./dto/create-comment.dto.js";
import { UpdateCommentDto } from "./dto/update-comment.dto.js";
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { CommentResponseDto } from "./dto/comment-response.dto.js";

@Controller("comment")
@ApiTags("Comments")
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @ApiOperation({ summary: "Create comment" })
  @ApiCreatedResponse({ description: "Returns created comment", type: CommentResponseDto })
  @Post()
  create(@Body() createCommentDto: CreateCommentDto) {
    return this.commentService.create(createCommentDto);
  }

  @ApiOperation({ summary: "Find all comments" })
  @ApiOkResponse({ description: "Returns list of comments", type: [CommentResponseDto] })
  @Get()
  findAll() {
    return this.commentService.findAll();
  }

  @ApiOperation({ summary: "Find comment by id" })
  @ApiOkResponse({ description: "Returns found comment", type: CommentResponseDto })
  @ApiNotFoundResponse({ description: "Comment not found" })
  @ApiParam({ name: "id", description: "ID of the comment" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.commentService.findOne(+id);
  }

  @ApiOperation({ summary: "Update comment by id" })
  @ApiOkResponse({ description: "Returns updated comment", type: CommentResponseDto })
  @ApiNotFoundResponse({ description: "Comment not found" })
  @ApiParam({ name: "id", description: "ID of the comment" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateCommentDto: UpdateCommentDto) {
    return this.commentService.update(+id, updateCommentDto);
  }

  @ApiOperation({ summary: "Remove comment by id" })
  @ApiOkResponse({ description: "Returns removed comment", type: CommentResponseDto })
  @ApiNotFoundResponse({ description: "Comment not found" })
  @ApiParam({ name: "id", description: "ID of the comment" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.commentService.remove(+id);
  }
}
