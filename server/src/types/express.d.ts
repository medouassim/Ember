import type { Types } from "mongoose";
import type { Request } from "express";
import { IUser } from "./models/user.ts";

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export type {};
