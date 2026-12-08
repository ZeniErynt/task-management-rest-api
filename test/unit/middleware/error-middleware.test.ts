import { NextFunction, Request, Response } from "express";
import { errorMiddleware } from "../../../src/middleware/error-middleware";
import { ErrUserIncorrectPassword, ErrUserInvalidCredentials, ErrUserNotFound } from "../../../src/model/user";
import { ErrTaskInvalidRequest, ErrTaskNotFound } from "../../../src/model/task";

function mockResponse(): Response {
     const res = { status: jest.fn(), json: jest.fn() };
     res.status.mockReturnValue(res);
     return res as unknown as Response;
}

describe("errorMiddleware", (): void => {

     const req = {} as Request;
     const next: NextFunction = jest.fn();

     it("should respond 400 with the message of an invalid request", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new ErrTaskInvalidRequest("Status must be TODO, PROGRESS, or COMPLETED"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(400);
          expect(res.json).toHaveBeenCalledWith({ success: false, message: "Status must be TODO, PROGRESS, or COMPLETED", data: {} });
     });

     it("should respond with the status of a user domain error", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new ErrUserNotFound("User not found"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(404);
          expect(jest.mocked(res.json).mock.calls[0][0].message).toBe("User not found");
     });

     it("should respond with the status of a task domain error", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new ErrTaskNotFound("Task not found"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(404);
          expect(jest.mocked(res.json).mock.calls[0][0].message).toBe("Task not found");
     });

     it("should respond 401 for an incorrect password", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new ErrUserIncorrectPassword("Current password is incorrect"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(401);
     });

     it("should respond 400 for other domain errors", (): void => {
          const res: Response = mockResponse();

          errorMiddleware(new ErrUserInvalidCredentials("Email or password is wrong"), req, res, next);

          expect(res.status).toHaveBeenCalledWith(400);
     });

     it("should respond 400 for a malformed JSON body", (): void => {
          const res: Response = mockResponse();
          const syntaxError: SyntaxError = Object.assign(new SyntaxError("Unexpected token"), { body: "{bad" });

          errorMiddleware(syntaxError, req, res, next);

          expect(res.status).toHaveBeenCalledWith(400);
     });

     it("should log an unknown error and respond 500 without leaking it", (): void => {
          const res: Response = mockResponse();
          const error: Error = new Error("boom");
          const consoleError = jest.spyOn(console, "error").mockImplementation((): void => {});

          errorMiddleware(error, req, res, next);

          expect(consoleError).toHaveBeenCalledWith(error);
          expect(jest.mocked(res.json).mock.calls[0][0].message).toBe("Internal server error");
          consoleError.mockRestore();
          expect(res.status).toHaveBeenCalledWith(500);
          expect(res.json).toHaveBeenCalledTimes(1);
     });

});
