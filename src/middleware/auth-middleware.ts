import { NextFunction, Request, Response } from "express";
import { User } from "@prisma/client";
import { prismaClient } from "../model/database";
import { json } from "../util/http-response";
import { TokenUtil } from "../util/tokenUtil";
import { JWTPayload } from "jose";

export interface AuthenticatedRequest extends Request {
     user?: User;
}

export async function authenticationMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
     const accessToken: any = req.cookies["login"];

     if (accessToken) {
          try {
               const decodeToken: JWTPayload = await TokenUtil.verify(accessToken);

               const fetchUserByTokenId: User | null = await prismaClient.user.findUnique({
                    where: { id: Number(decodeToken.id) }
               });

               if (!fetchUserByTokenId) {
                    json(res, 401, "Access denied", {}, "Missing or invalid token");
                    return;
               }

               req.user = fetchUserByTokenId;
               next();
          } catch (error) {
               json(res, 401, "Access denied", {}, "Missing or invalid token");
          }
     } else {
          json(res, 401, "Access denied", {}, "Missing or invalid token");
     }
}