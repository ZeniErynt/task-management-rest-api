import { User } from "@prisma/client";
import { prismaClient } from "../model/database";
import bcrypt from "bcrypt";
import { 
     UserChangePasswordRequest, 
     UserLoginRequest, 
     UserResponse, 
     UserRegisterRequest, 
     UserUpdateRequest, 
     toUserResponse, 
     UserAlreadyExistsError, 
     UserInvalidCredentialsError, 
     UserIncorrectPasswordError 
} from "../model/user";

export class UserService {

     public static async register(req: UserRegisterRequest): Promise<UserResponse> {
          const existingUserCount: number = await prismaClient.user.count({
               where: { username: req.username }
          });
          if (existingUserCount != 0) {
               throw new UserAlreadyExistsError(400, "Rejected to create a User", "User already exists");
          }

          const user: User = await prismaClient.user.create({
               data: { ...req, password: await bcrypt.hash(req.password, 10) }
          });
          return toUserResponse(user);
     }

     public static async login(req: UserLoginRequest): Promise<UserResponse> {
          const user: User | null = await prismaClient.user.findFirst({
               where: { email: req.email }
          });
          if (!user) {
               throw new UserInvalidCredentialsError(400, "Rejected to a login user", "Email or password is wrong");
          }

          const isPasswordValid: boolean = await bcrypt.compare(
               req.password, user.password,
          );
          if (!isPasswordValid) {
               throw new UserInvalidCredentialsError(400, "Rejected to a login user", "Email or password is wrong");
          }

          return toUserResponse(user);
     }

     public static async getProfile(user: User): Promise<UserResponse> {
          return toUserResponse(user);
     }

     public static async updateProfile(userId: number, req: UserUpdateRequest): Promise<UserResponse> {
          const user: User = await prismaClient.user.update({
               where: { id: userId }, data: req,
          });
          return toUserResponse(user);
     }

     public static async changePassword(user: User, req: UserChangePasswordRequest): Promise<UserResponse> {
          const isCurrentPasswordValid: boolean = await bcrypt.compare(
               req.currentPassword, user.password,
          );
          if (!isCurrentPasswordValid) {
               throw new UserIncorrectPasswordError(401, "Rejected to change password", "Incorrect current password");
          }

          const updatedUser: User = await prismaClient.user.update({
               where: { id: user.id },
               data: { password: await bcrypt.hash(req.newPassword, 10) }
          });
          return toUserResponse(updatedUser);
     }

}