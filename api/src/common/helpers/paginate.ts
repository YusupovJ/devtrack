import { FindManyOptions, ObjectLiteral, Repository } from "typeorm";
import { PaginationDto } from "../dto/pagination.dto.js";
import { IPaginate } from "../types/index.js";

export const paginate = async <T extends ObjectLiteral>(
  repo: Repository<T>,
  query: PaginationDto,
  findManyOptions?: Omit<FindManyOptions<T>, "take" | "skip">,
): Promise<IPaginate<T>> => {
  const [data, total] = await repo.findAndCount({
    ...findManyOptions,
    take: query.limit,
    skip: (query.page - 1) * query.limit,
  });

  const totalPages = Math.ceil(total / query.limit);

  return {
    data,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages,
      hasNext: query.page < totalPages,
      hasPrev: query.page > 1,
    },
  };
};
