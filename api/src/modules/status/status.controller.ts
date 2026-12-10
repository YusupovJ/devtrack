import { Controller, Get, Post, Body, Patch, Param, Delete } from "@nestjs/common";
import { StatusService } from "./status.service.js";
import { CreateStatusDto } from "./dto/create-status.dto.js";
import { UpdateStatusDto } from "./dto/update-status.dto.js";
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { StatusResponseDto } from "./dto/status-response.dto.js";

@Controller("status")
@ApiTags("Statuses")
export class StatusController {
  constructor(private readonly statusService: StatusService) {}

  @ApiOperation({ summary: "Create status" })
  @ApiCreatedResponse({ description: "Returns created status", type: StatusResponseDto })
  @Post()
  create(@Body() createStatusDto: CreateStatusDto) {
    return this.statusService.create(createStatusDto);
  }

  @ApiOperation({ summary: "Find all statuses" })
  @ApiOkResponse({ description: "Returns list of statuses", type: [StatusResponseDto] })
  @Get()
  findAll() {
    return this.statusService.findAll();
  }

  @ApiOperation({ summary: "Find status by id" })
  @ApiOkResponse({ description: "Returns found status", type: StatusResponseDto })
  @ApiNotFoundResponse({ description: "Status not found" })
  @ApiParam({ name: "id", description: "ID of the status" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.statusService.findOne(+id);
  }

  @ApiOperation({ summary: "Update status by id" })
  @ApiOkResponse({ description: "Returns updated status", type: StatusResponseDto })
  @ApiNotFoundResponse({ description: "Status not found" })
  @ApiParam({ name: "id", description: "ID of the status" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateStatusDto: UpdateStatusDto) {
    return this.statusService.update(+id, updateStatusDto);
  }

  @ApiOperation({ summary: "Remove status by id" })
  @ApiOkResponse({ description: "Returns removed status", type: StatusResponseDto })
  @ApiNotFoundResponse({ description: "Status not found" })
  @ApiParam({ name: "id", description: "ID of the status" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.statusService.remove(+id);
  }
}
