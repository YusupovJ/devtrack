import { Request } from "express";

export interface ITokenPayload {
  userId: number;
  sessionId: string;
}

export interface AuthRequest extends Request {
  payload: ITokenPayload;
}

export interface IPaginate<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export enum SortOrderEnum {
  ASC = "ASC",
  DESC = "DESC",
}

export interface OtpRecord {
  email: string;
  hashedOtp: string;
}

export interface OtpJobData {
  email: string;
  otp: string;
}
