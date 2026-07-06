import { NextFunction, Response } from "express";
import { RequestUserValidator } from "../types/request-middleware";
import jwt, { JwtPayload } from "jsonwebtoken";
import { User } from "@prisma/client";
import { prismaClient } from "../app/database";
import { HttpResponseDispatcher } from "../util/sendJsonResponsUtil";

export async function authenticationMiddleware(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
     // Access token dari cookie
     const accessToken: any = request.cookies["login"];

     if (accessToken) {
          try {
               const decodeToken: string | JwtPayload = jwt.verify(accessToken, process.env.TOKEN_SECRET_KEY!);

               const fetchUserByTokenUsername: User | null = await prismaClient.user.findFirst({
                    where: { username: decodeToken.username }
               });

               if (!fetchUserByTokenUsername) {
                    HttpResponseDispatcher.dispatchJsonResponse(response, 401, "Access denied", {}, "Missing or invalid token");
               }

               request.user = fetchUserByTokenUsername!;
               next();
          } catch (error) {
     
               HttpResponseDispatcher.dispatchJsonResponse(response, 401, "Access denied", {}, "Missing or invalid token");
          }
     } else {
          HttpResponseDispatcher.dispatchJsonResponse(response, 401, "Access denied", {}, "Missing or invalid token");
     }
}