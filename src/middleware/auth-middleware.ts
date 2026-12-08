import { NextFunction, Request, Response } from "express";
import { JWTPayload } from "jose";
import { fail } from "../controller/response";
import { TokenUtil } from "../service/token";

export interface AuthRequest extends Request {
     userId?: number;
}

// Returns the user id from a valid login token, or null when the token is missing, invalid, or expired
async function userIdFromToken(token: string | undefined): Promise<number | null> {
     if (!token) {
          return null;
     }

     try {
          const payload: JWTPayload = await TokenUtil.verify(token);
          const userId: number = Number(payload.id);

          return Number.isInteger(userId) ? userId : null;
     } catch (error) {
          return null;
     }
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
     const userId: number | null = await userIdFromToken(req.cookies["login"]);

     if (userId === null) {
          fail(res, 401, "Missing or invalid login token");
          return;
     }

     req.userId = userId;
     next();
}
