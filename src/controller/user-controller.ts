import { CookieOptions, NextFunction, Request, Response } from "express";
import { UserService } from "../service/user-service";
import { TokenUtil } from "../service/token";
import { AuthRequest } from "../middleware/auth-middleware";
import { success } from "./response";
import {
     UserChangePasswordRequest,
     UserLoginRequest,
     UserResponse,
     UserRegisterRequest,
     UserUpdateRequest,
     ErrUser
} from "../model/user";

// The JWT lives in an httpOnly cookie, so scripts in the browser cannot read it
const LOGIN_COOKIE_OPTIONS: CookieOptions = { httpOnly: true, secure: true, sameSite: "strict" };

export class UserController {

     public constructor(private readonly userService: UserService) {}

     public async register(req: Request, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: UserRegisterRequest = req.body;

               const user: UserResponse = await this.userService.register(request);

               success(res, 201, "User registered", user);
          } catch (err) {
               next(err);
          }
     }

     public async login(req: Request, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: UserLoginRequest = req.body;

               const user: UserResponse = await this.userService.login(request);

               // Only the id goes into the token, so it never holds a stale username or email
               const token: string = await TokenUtil.sign({ id: user.id }, process.env.EXPIRES_IN!);

               res.cookie("login", token, { ...LOGIN_COOKIE_OPTIONS, expires: TokenUtil.expiresAt(token) });

               success(res, 200, "Logged in", user);
          } catch (err) {
               next(err);
          }
     }

     public logout(req: Request, res: Response): void {
          res.clearCookie("login", LOGIN_COOKIE_OPTIONS);

          success(res, 200, "Logged out", {});
     }

     public async getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const user: UserResponse = await this.userService.getProfile(req.userId!);

               success(res, 200, "User retrieved", user);
          } catch (err) {
               next(err);
          }
     }

     public async updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: UserUpdateRequest = req.body;

               const user: UserResponse = await this.userService.updateProfile(req.userId!, request);

               success(res, 200, "User updated", user);
          } catch (err) {
               next(err);
          }
     }

     public async changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: UserChangePasswordRequest = req.body;

               const user: UserResponse = await this.userService.changePassword(req.userId!, request);

               success(res, 200, "Password changed", user);
          } catch (err) {
               next(err);
          }
     }

}
