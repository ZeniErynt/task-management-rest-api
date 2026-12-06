import { NextFunction, Request, Response } from "express";
import { UserService } from "../service/user-service";
import { RequestUserValidator } from "../types/request-middleware";
import { HttpResponse } from "../util/http-response";
import { TokenUtil } from "../util/tokenUtil";
import { Validation } from "../validation/validation";
import { 
     UserChangePasswordRequest, 
     UserLoginRequest, 
     UserResponse, 
     UserRegisterRequest, 
     UserUpdateRequest,
     UserRules,
} from "../model/user";

export class UserController {

     public static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: UserRegisterRequest = Validation.validate(UserRules.register, req.body);

               const user: UserResponse = await UserService.register(request);

               HttpResponse.json(res, 200, "Register successfully", user, {});
          } catch (error) {
               next(error);
          }
     }

     public static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: UserLoginRequest = Validation.validate(UserRules.login, req.body);

               const user: UserResponse = await UserService.login(request);

               const token: string = await TokenUtil.sign(
                    { ...user }, process.env.EXPIRES_IN!
               );
               res.cookie("login", token, { httpOnly: true, secure: true, sameSite: "strict" });

               HttpResponse.json(res, 200, "User logged in successfully", user, {});
          } catch (error) {
               next(error);
          }
     }

     public static async getProfile(req: RequestUserValidator, res: Response, next: NextFunction): Promise<void> {
          try {
               const user: UserResponse = await UserService.getProfile(req.user!);

               HttpResponse.json(res, 200, "User data retrieved successfully", user, {});
          } catch (error) {
               next(error);
          }
     }

     public static async updateProfile(req: RequestUserValidator, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: UserUpdateRequest = Validation.validate(UserRules.update, req.body);

               const user: UserResponse = await UserService.updateProfile(req.user!.id, request);

               HttpResponse.json(res, 200, "User updated successfully", user, {});
          } catch (error) {
               next(error);
          }
     }

     public static async changePassword(req: RequestUserValidator, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: UserChangePasswordRequest = Validation.validate(UserRules.changePassword, req.body);

               const user: UserResponse = await UserService.changePassword(req.user!, request);

               HttpResponse.json(res, 200, "Password updated successfully", user, {});
          } catch (error) {
               next(error);
          }
     }

}