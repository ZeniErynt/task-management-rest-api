import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import {
     ErrUser,
     ErrUserIncorrectPassword,
     ErrUserNotFound
} from "../model/user";
import { ErrTask, TaskNotFoundError } from "../model/task";
import { json } from "../controller/response";

// Maps each domain error to its HTTP status, so services stay unaware of HTTP
function statusOf(err: ErrUser | ErrTask): number {
     if (err instanceof ErrUserNotFound || err instanceof TaskNotFoundError) {
          return 404;
     }

     if (err instanceof ErrUserIncorrectPassword) {
          return 401;
     }

     // ErrUserAlreadyExists, ErrUserInvalidCredentials, TaskInvalidStatusError
     return 400;
}

export function errorMiddleware(err: Error, req: Request, res: Response, next: NextFunction): void {
     if (err instanceof ZodError) {
          const handleIssueZod = err.issues.map(issue => (
               { path: issue.path.join("."), message: issue.message }
          ));

          json(res, 400, "Validation failed. Please check your input.", {}, handleIssueZod);
          return;
     }

     // Malformed JSON body, thrown by express.json()
     if (err instanceof SyntaxError && "body" in err) {
          json(res, 400, "Invalid JSON body", {}, err.message);
          return;
     }

     if (err instanceof ErrUser || err instanceof ErrTask) {
          json(res, statusOf(err), err.message, {}, err.errors);
          return;
     }
     
     json(res, 500, "Server errors", {}, "Server internal errors");
}