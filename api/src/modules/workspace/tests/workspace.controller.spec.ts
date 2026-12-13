import { Test, TestingModule } from "@nestjs/testing";
import { WorkspaceController } from "../workspace.controller.js";
import { WorkspaceService } from "../workspace.service.js";

describe("WorkspaceController", () => {
  let controller: WorkspaceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkspaceController],
      providers: [WorkspaceService],
    }).compile();

    controller = module.get<WorkspaceController>(WorkspaceController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
