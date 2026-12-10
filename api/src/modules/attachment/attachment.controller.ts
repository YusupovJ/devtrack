import { Controller, Get, Post, Body, Patch, Param, Delete } from "@nestjs/common";
import { AttachmentService } from "./attachment.service.js";
import { CreateAttachmentDto } from "./dto/create-attachment.dto.js";
import { UpdateAttachmentDto } from "./dto/update-attachment.dto.js";
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { AttachmentResponseDto } from "./dto/attachment-response.dto.js";

@Controller("attachment")
@ApiTags("Attachments")
export class AttachmentController {
  constructor(private readonly attachmentService: AttachmentService) {}

  @ApiOperation({ summary: "Create attachment" })
  @ApiCreatedResponse({ description: "Returns created attachment", type: AttachmentResponseDto })
  @Post()
  create(@Body() createAttachmentDto: CreateAttachmentDto) {
    return this.attachmentService.create(createAttachmentDto);
  }

  @ApiOperation({ summary: "Find all attachments" })
  @ApiOkResponse({ description: "Returns list of attachments", type: [AttachmentResponseDto] })
  @Get()
  findAll() {
    return this.attachmentService.findAll();
  }

  @ApiOperation({ summary: "Find attachment by id" })
  @ApiOkResponse({ description: "Returns found attachment", type: AttachmentResponseDto })
  @ApiNotFoundResponse({ description: "Attachment not found" })
  @ApiParam({ name: "id", description: "ID of the attachment" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.attachmentService.findOne(+id);
  }

  @ApiOperation({ summary: "Update attachment by id" })
  @ApiOkResponse({ description: "Returns updated attachment", type: AttachmentResponseDto })
  @ApiNotFoundResponse({ description: "Attachment not found" })
  @ApiParam({ name: "id", description: "ID of the attachment" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateAttachmentDto: UpdateAttachmentDto) {
    return this.attachmentService.update(+id, updateAttachmentDto);
  }

  @ApiOperation({ summary: "Remove attachment by id" })
  @ApiOkResponse({ description: "Returns removed attachment", type: AttachmentResponseDto })
  @ApiNotFoundResponse({ description: "Attachment not found" })
  @ApiParam({ name: "id", description: "ID of the attachment" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.attachmentService.remove(+id);
  }
}
