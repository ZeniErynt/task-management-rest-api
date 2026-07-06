import { User } from "@prisma/client";
import { prismaClient } from "../app/database";
import { ResponseError } from "../error/response-error";
import { ChangePasswordRequest, LoginRequest, UserOperationOutcome, RegisterRequest, UpdateRequest, convertToUserResponseOutcome } from "../model/user-management";
import { UserValidationRules } from "../validation/user-validation";
import { Validation } from "../validation/validation";
import bcrypt from 'bcrypt';
import { ZodError } from "zod";

export class UserService {

     public static async register(registerRequest: RegisterRequest): Promise<UserOperationOutcome | ResponseError | ZodError> {
          Validation.validate(UserValidationRules.REGISTRATION_VALIDATION_RULES, registerRequest);

          const totalUserWithSameUsername: number = await prismaClient.user.count({
               where: { username: registerRequest.username }
          });

          if (totalUserWithSameUsername != 0) {
               throw new ResponseError(400, "Rejected to create a User", "User already exists");
          }

          const createRecordUser: User = await prismaClient.user.create({
               data: { ...registerRequest, password: await bcrypt.hash(registerRequest.password, 10) }
          });

          return convertToUserResponseOutcome(createRecordUser);
     }

     public static async login(loginRequest: LoginRequest): Promise<UserOperationOutcome | ResponseError | ZodError> {
          Validation.validate(UserValidationRules.LOGIN_VALIDATION_RULES, loginRequest);

          const checkUserInDatabase: User | null = await prismaClient.user.findFirst({
               where: { email: loginRequest.email }
          });

          if (!checkUserInDatabase) {
               throw new ResponseError(400, "Rejected to a login user", "Email or password is wrong");
          }

          const checkPasswordIsValid: boolean = await bcrypt.compare(loginRequest.password, checkUserInDatabase.password);

          if (!checkPasswordIsValid) {
               throw new ResponseError(400, "Rejected to a login user", "Email or password is wrong");
          }

          return convertToUserResponseOutcome(checkUserInDatabase);
     }

     public static async getProfile(user: User): Promise<UserOperationOutcome> {
          return convertToUserResponseOutcome(user);
     }

     public static async updateProfile(updateRequest: UpdateRequest): Promise<UserOperationOutcome | ZodError> {
          Validation.validate(UserValidationRules.UPDATE_VALIDATION_RULES, updateRequest);

          const updateRecord: User = await prismaClient.user.update({
               where: { id: updateRequest.id }, data: updateRequest
          });

          return convertToUserResponseOutcome(updateRecord);
     }

     public static async changePassword(changePasswordRequest: ChangePasswordRequest): Promise<UserOperationOutcome | ResponseError | ZodError> {
          Validation.validate(UserValidationRules.CHANGE_PASSWORD_VALIDATION_RULES, changePasswordRequest);

          const isCurrentPasswordValid: boolean = await bcrypt.compare(changePasswordRequest.currentPassword, changePasswordRequest.oldPassword);

          if (!isCurrentPasswordValid) {
               throw new ResponseError(401, "Rejected to change password", "Incorrect current password");
          }

          const updatePasswordUser: User = await prismaClient.user.update({
               where: { id: changePasswordRequest.userId }, 
               data: { password: await bcrypt.hash(changePasswordRequest.newPassword, 10) }
          });

          return convertToUserResponseOutcome(updatePasswordUser);
     }

}