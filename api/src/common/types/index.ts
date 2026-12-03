import { Request } from "express";

export interface ITokenPayload {
  userId: number;
  sessionId: string;
}

export interface AuthRequest extends Request {
  payload: ITokenPayload;
}
