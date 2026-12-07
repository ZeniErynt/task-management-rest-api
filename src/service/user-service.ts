import { User } from "@prisma/client";
import bcrypt from "bcrypt";
import { UserRepository } from "../repository/user-repository";
import {
     UserChangePasswordRequest,
     UserLoginRequest,
     UserResponse,
     UserRegisterRequest,
     UserUpdateRequest,
     toUserResponse,
     ErrUserAlreadyExists,
     ErrUserInvalidCredentials,
     ErrUserIncorrectPassword,
     ErrUserNotFound
} from "../model/user";

export class UserService {

     public constructor(private readonly userRepository: UserRepository) {}

     public async register(req: UserRegisterRequest): Promise<UserResponse> {
          const existingUserCount: number = await this.userRepository.countByUsernameOrEmail(req.username, req.email);
          if (existingUserCount != 0) {
               throw new ErrUserAlreadyExists("Rejected to create a User", "Username or email already exists");
          }

          const user: User = await this.userRepository.create({
               ...req, password: await bcrypt.hash(req.password, 10)
          });
          return toUserResponse(user);
     }

     public async login(req: UserLoginRequest): Promise<UserResponse> {
          const user: User | null = await this.userRepository.findByEmail(req.email);
          if (!user) {
               throw new ErrUserInvalidCredentials("Rejected to a login user", "Email or password is wrong");
          }

          const isPasswordValid: boolean = await bcrypt.compare(
               req.password, user.password,
          );
          if (!isPasswordValid) {
               throw new ErrUserInvalidCredentials("Rejected to a login user", "Email or password is wrong");
          }

          return toUserResponse(user);
     }

     public async getProfile(userId: number): Promise<UserResponse> {
          const user: User | null = await this.userRepository.findById(userId);
          if (!user) {
               throw new ErrUserNotFound("Rejected to get a user", "User not found");
          }

          return toUserResponse(user);
     }

     public async updateProfile(userId: number, req: UserUpdateRequest): Promise<UserResponse> {
          const user: User | null = await this.userRepository.findById(userId);
          if (!user) {
               throw new ErrUserNotFound("Rejected to update a user", "User not found");
          }

          const existingUserCount: number = await this.userRepository.countByUsernameOrEmail(req.username, req.email, userId);
          if (existingUserCount != 0) {
               throw new ErrUserAlreadyExists("Rejected to update a user", "Username or email already exists");
          }

          const updatedUser: User = await this.userRepository.update(userId, req);
          return toUserResponse(updatedUser);
     }

     public async changePassword(userId: number, req: UserChangePasswordRequest): Promise<UserResponse> {
          const user: User | null = await this.userRepository.findById(userId);
          if (!user) {
               throw new ErrUserNotFound("Rejected to change password", "User not found");
          }

          const isCurrentPasswordValid: boolean = await bcrypt.compare(
               req.currentPassword, user.password,
          );
          if (!isCurrentPasswordValid) {
               throw new ErrUserIncorrectPassword("Rejected to change password", "Incorrect current password");
          }

          const updatedUser: User = await this.userRepository.update(userId, {
               password: await bcrypt.hash(req.newPassword, 10)
          });
          return toUserResponse(updatedUser);
     }

}
