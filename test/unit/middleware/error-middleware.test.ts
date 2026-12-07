import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { errorMiddleware } from "../../../src/middleware/error-middleware";
import { ErrUserAlreadyExists, ErrUserIncorrectPassword, ErrUserNotFound } from "../../../src/model/user";
import { TaskInvalidStatusError, TaskNotFoundError } from "../../../src/model/task";

function mockResponse(): Response {
     const res = { status: jest.fn(), json: jest.fn() };
     res.status.mockReturnValue(res);
     return res as unknown as Response;
}

describe("errorMiddleware", (): void => {

     const req = {} as Request;
     const next: NextFunction = jest.fn();

     it("should respond 400 with the field issues for a ZodError", (): void => {
          const res: Response = mockResponse();
          const zodError = z.object({ title: z.string() }).safeParse({}).error!;

          errorMiddleware(zodError, req, res, next);

          expect(res.status).toHaveBeenCalledWith(400);
          expect(res.json).toHaveBeenCalledTimes(1);
          expect(jest.mocked(res.json).mock.calls[0][0].errors).toEqual([{ path: "title", message: "Required" }]);
     });

     it("should respond with the status of a user domain error", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new ErrUserNotFound("Rejected to get a user", "User not found"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(404);
          expect(jest.mocked(res.json).mock.calls[0][0].errors).toBe("User not found");
     });

     it("should respond with the status of a task domain error", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new TaskNotFoundError("Not found", "Task not found"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(404);
          expect(jest.mocked(res.json).mock.calls[0][0].errors).toBe("Task not found");
     });

     it("should respond 401 for an incorrect password", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new ErrUserIncorrectPassword("Rejected to change password", "Incorrect current password"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(401);
     });

     it("should respond 400 for other domain errors", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new ErrUserAlreadyExists("Rejected to create a User", "User already exists"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(400);
     });

     it("should respond 400 for an invalid task status", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new TaskInvalidStatusError("Invalid status query parameter", "Unknown status"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(400);
     });

     it("should respond 400 for a malformed JSON body", (): void => {
          const res: Response = mockResponse();
          const syntaxError: SyntaxError = Object.assign(new SyntaxError("Unexpected token"), { body: "{bad" });

          errorMiddleware(syntaxError, req, res, next);

          expect(res.status).toHaveBeenCalledWith(400);
     });

     it("should respond 500 for an unknown error", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new Error("boom"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(500);
          expect(res.json).toHaveBeenCalledTimes(1);
     });

});
