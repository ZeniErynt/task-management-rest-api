import { NextFunction, Request, Response } from "express";
import { ChangePasswordRequest, UpdateRequest, UserOperationOutcome } from "../model/user-management";
import { ResponseError } from "../error/response-error";
import { UserService } from "../service/user-service";
import jwt from 'jsonwebtoken';
import { RequestUserValidator } from "../types/request-middleware";
import { ZodError } from "zod";
import { HttpResponseDispatcher } from "../util/sendJsonResponsUtil";

export class UserController {
     public static async submitRegister(request: Request, response: Response, next: NextFunction): Promise<void> {
          try {
               const submitRegisterConfirmation: UserOperationOutcome | ResponseError | ZodError = 
                    await UserService.register(request.body);

               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Register successfully", submitRegisterConfirmation, {});
          } catch (error) {
               next(error);
          }
     }

     public static async submitLogin(request: Request, response: Response, next: NextFunction): Promise<void> {
          try {
               const submitUserLoginConfirmation: UserOperationOutcome | ResponseError | ZodError = 
                    await UserService.login(request.body);

               const createToken: string = jwt.sign({ ...submitUserLoginConfirmation }, process.env.TOKEN_SECRET_KEY!, 
                    { expiresIn: process.env.EXPIRES_IN! });

               response.cookie("login", createToken, { httpOnly: true, secure: true, sameSite: "strict" });

          
               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "User logged in successfully", submitUserLoginConfirmation, {});
          } catch (error) {
               next(error);
          }
     }

     public static async submitGetProfile(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const submitGetProfileUserConfirmation: UserOperationOutcome = 
                    await UserService.getProfile(request.user!);
          
               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "User data retrieved successfully", submitGetProfileUserConfirmation, {});
          } catch (error) {
               next(error);
          }
     }

     public static async submitUpdateProfile(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const updateProfileRequest: UpdateRequest = {
                    id: request.user?.id!,
                    ...request.body,
               }

               const submitUpdateProfileConfirmation: UserOperationOutcome | ZodError = 
                    await UserService.updateProfile(updateProfileRequest);

               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "User updated successfully", submitUpdateProfileConfirmation, {});
          } catch (error) {
               console.info(error);
               next(error);
          }
     }

     public static async submitChangePassword(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const changePwRequest: ChangePasswordRequest = {
                    userId: request.user?.id!,
                    oldPassword: request.user?.password!,
                    currentPassword: request.body.currentPassword,
                    newPassword: request.body.newPassword
               }
          
               const submitChangePasswordUserConfirmation: UserOperationOutcome | ResponseError | ZodError = 
                    await UserService.changePassword(changePwRequest);
          
               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Password updated successfully", submitChangePasswordUserConfirmation, {});
          } catch (error) {
               next(error);
          }
     }

}