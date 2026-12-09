import { applyDecorators, Type } from "@nestjs/common";
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from "@nestjs/swagger";

export const ApiPaginatedResponse = <TModel extends Type<unknown>>(model: TModel, description?: string) =>
  applyDecorators(
    ApiExtraModels(model),
    ApiOkResponse({
      description,
      schema: {
        type: "object",
        required: ["data", "meta"],
        properties: {
          data: {
            type: "array",
            items: { $ref: getSchemaPath(model) },
          },
          meta: {
            type: "object",
            required: ["page", "limit", "total", "totalPages", "hasNext", "hasPrev"],
            properties: {
              page: { type: "number", example: 1 },
              limit: { type: "number", example: 15 },
              total: { type: "number", example: 42 },
              totalPages: { type: "number", example: 3 },
              hasNext: { type: "boolean" },
              hasPrev: { type: "boolean" },
            },
          },
        },
      },
    }),
  );
