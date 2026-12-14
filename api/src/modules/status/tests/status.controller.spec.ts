import { Test, TestingModule } from "@nestjs/testing";
import { StatusController } from "../status.controller.js";
import { StatusService } from "../status.service.js";

describe("StatusController", () => {
  let controller: StatusController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StatusController],
      providers: [StatusService],
    }).compile();

    controller = module.get<StatusController>(StatusController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
