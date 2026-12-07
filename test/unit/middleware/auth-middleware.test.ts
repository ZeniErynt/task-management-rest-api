import { NextFunction, Response } from "express";
import { AuthRequest, authMiddleware } from "../../../src/middleware/auth-middleware";
import { TokenUtil } from "../../../src/service/token";

function mockRequest(cookie?: string): AuthRequest {
     return { cookies: cookie ? { login: cookie } : {} } as AuthRequest;
}

function mockResponse(): Response {
     const res = { status: jest.fn(), json: jest.fn() };
     res.status.mockReturnValue(res);
     return res as unknown as Response;
}

describe("authMiddleware", (): void => {

     let next: NextFunction;

     beforeEach((): void => {
          process.env.TOKEN_SECRET_KEY = "unit-test-secret";
          next = jest.fn();
     });

     it("should respond 401 when the cookie is missing", async (): Promise<void> => {
          const res: Response = mockResponse();

          await authMiddleware(mockRequest(), res, next);

          expect(res.status).toHaveBeenCalledWith(401);
          expect(next).not.toHaveBeenCalled();
     });

     it("should respond 401 when the token is invalid", async (): Promise<void> => {
          const res: Response = mockResponse();

          await authMiddleware(mockRequest("not-a-jwt"), res, next);

          expect(res.status).toHaveBeenCalledWith(401);
          expect(next).not.toHaveBeenCalled();
     });

     it("should respond 401 when the token has no user id", async (): Promise<void> => {
          const res: Response = mockResponse();

          await authMiddleware(mockRequest(await TokenUtil.sign({ username: "example" }, "1h")), res, next);

          expect(res.status).toHaveBeenCalledWith(401);
          expect(res.json).toHaveBeenCalledTimes(1);
          expect(next).not.toHaveBeenCalled();
     });

     it("should attach the user id and call next when the token is valid", async (): Promise<void> => {
          const req: AuthRequest = mockRequest(await TokenUtil.sign({ id: 1 }, "1h"));

          await authMiddleware(req, mockResponse(), next);

          expect(req.userId).toBe(1);
          expect(next).toHaveBeenCalledTimes(1);
     });

});
