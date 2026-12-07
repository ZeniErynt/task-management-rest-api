import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import {
     ErrUser,
     ErrUserIncorrectPassword,
     ErrUserNotFound
} from "../model/user";
import { ErrTask, TaskInvalidStatusError, TaskNotFoundError } from "../model/task";
import { json } from "../controller/response";

// Maps each domain error to its HTTP status, so services stay unaware of HTTP
function statusOf(err: ErrUser | ErrTask): number {
     if (err instanceof ErrUserNotFound || err instanceof TaskNotFoundError || err instanceof TaskInvalidStatusError) {
          return 404;
     }

     if (err instanceof ErrUserIncorrectPassword) {
          return 401;
     }

     // ErrUserAlreadyExists, ErrUserInvalidCredentials
     return 400;
}

export function errorMiddleware(err: Error, req: Request, res: Response, next: NextFunction): void {
     if (err instanceof ZodError) {
          const handleIssueZod = err.issues.map(issue => (
               { path: issue.path.join("."), message: issue.message }
          ));

          json(res, 403, "Validation failed. Please check your input.", {}, handleIssueZod);
          return;
     }

     if (err instanceof ErrUser || err instanceof ErrTask) {
          json(res, statusOf(err), err.message, {}, err.errors);
          return;
     }
     
     json(res, 500, "Server erorrs", {}, "Server internal errors");
}