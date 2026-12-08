import { User } from "@prisma/client";
import bcrypt from "bcrypt";
import { UserRepository } from "../repository/user-repository";
import {
     UserChangePasswordRequest,
     UserLoginRequest,
     UserResponse,
     UserRegisterRequest,
     UserUpdateRequest,
     UserRules,
     toUserResponse,
     ErrUserAlreadyExists,
     ErrUserInvalidRequest,
     ErrUserInvalidCredentials,
     ErrUserIncorrectPassword,
     ErrUserNotFound
} from "../model/user";

export class UserService {

     public constructor(private readonly userRepository: UserRepository) {}

     public async register(req: UserRegisterRequest): Promise<UserResponse> {
          const result = UserRules.register.safeParse(req);
          if (!result.success) {
               throw new ErrUserInvalidRequest("Username, email, or password is invalid");
          }

          const user: User | null = await this.userRepository.create({
               ...result.data, password: await bcrypt.hash(result.data.password, 10)
          });
          if (!user) {
               throw new ErrUserAlreadyExists("Username or email is already taken");
          }

          return toUserResponse(user);
     }

     public async login(req: UserLoginRequest): Promise<UserResponse> {
          const result = UserRules.login.safeParse(req);
          if (!result.success) {
               throw new ErrUserInvalidRequest("Email or password is invalid");
          }

          const user: User | null = await this.userRepository.findByEmail(result.data.email);
          if (!user) {
               throw new ErrUserInvalidCredentials("Email or password is wrong");
          }

          const isPasswordValid: boolean = await bcrypt.compare(
               result.data.password, user.password,
          );
          if (!isPasswordValid) {
               throw new ErrUserInvalidCredentials("Email or password is wrong");
          }

          return toUserResponse(user);
     }

     public async getProfile(userId: number): Promise<UserResponse> {
          const user: User | null = await this.userRepository.findById(userId);
          if (!user) {
               throw new ErrUserNotFound("User not found");
          }

          return toUserResponse(user);
     }

     public async updateProfile(userId: number, req: UserUpdateRequest): Promise<UserResponse> {
          const result = UserRules.update.safeParse(req);
          if (!result.success) {
               throw new ErrUserInvalidRequest("Username or email is invalid");
          }

          const user: User | null = await this.userRepository.findById(userId);
          if (!user) {
               throw new ErrUserNotFound("User not found");
          }

          const updatedUser: User | null = await this.userRepository.updateProfile(userId, result.data);
          if (!updatedUser) {
               throw new ErrUserAlreadyExists("Username or email is already taken");
          }

          return toUserResponse(updatedUser);
     }

     public async changePassword(userId: number, req: UserChangePasswordRequest): Promise<UserResponse> {
          const result = UserRules.changePassword.safeParse(req);
          if (!result.success) {
               throw new ErrUserInvalidRequest("Current or new password is invalid");
          }

          const user: User | null = await this.userRepository.findById(userId);
          if (!user) {
               throw new ErrUserNotFound("User not found");
          }

          const isCurrentPasswordValid: boolean = await bcrypt.compare(
               result.data.currentPassword, user.password,
          );
          if (!isCurrentPasswordValid) {
               throw new ErrUserIncorrectPassword("Current password is incorrect");
          }

          const updatedUser: User = await this.userRepository.updatePassword(
               userId, await bcrypt.hash(result.data.newPassword, 10),
          );
          return toUserResponse(updatedUser);
     }

}
