import { BadRequestException } from "@nestjs/common";
import { INT4_MAX, SLUG_REGEX } from "../../config/constants.js";

export const parseIdOrSlug = (idOrSlug: string): { id: number } | { slug: string } => {
  if (/^\d+$/.test(idOrSlug)) {
    const id = Number(idOrSlug);
    if (id > 0 && id <= INT4_MAX) return { id };
  } else if (SLUG_REGEX.test(idOrSlug)) {
    return { slug: idOrSlug };
  }

  throw new BadRequestException("Invalid id or slug");
};
