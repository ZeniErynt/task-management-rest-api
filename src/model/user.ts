import { User } from "@prisma/client";
import { ZodType, z } from "zod";

// Domain DTO
export type UserRegisterRequest = {
     readonly username: string;
     readonly email: string;
     readonly password: string;
}

export type UserLoginRequest = {
     readonly email: string;
     readonly password: string;
}

export type UserUpdateRequest = {
     readonly username?: string;
     readonly email?: string;
}

export type UserChangePasswordRequest = {
     readonly currentPassword: string;
     readonly newPassword: string;
}

export type UserResponse = {
     readonly id: number;
     readonly username: string;
     readonly email: string;
}

export function toUserResponse(user: User): UserResponse {
     return {
          id: user.id,
          username: user.username,
          email: user.email
     };
}

// Domain Rules
export class UserRules {

     public static readonly register: ZodType<UserRegisterRequest> = z.object({
          username: z.string().min(5).max(255),
          email: z.string().email().endsWith(".com"),
          password: z.string().min(5).max(255).regex(/^[A-Za-z].*$/)
     });

     public static readonly login: ZodType<UserLoginRequest> = z.object({
          email: z.string().email().endsWith(".com"),
          password: z.string().min(5).max(255).regex(/^[A-Za-z].*$/)
     });

     public static readonly update: ZodType<UserUpdateRequest> = z.object({
          username: z.string().min(5).max(255).optional(),
          email: z.string().email().endsWith(".com").optional()
     });

     public static readonly changePassword: ZodType<UserChangePasswordRequest> = z.object({
          currentPassword: z.string().min(5).max(255).regex(/^[A-Za-z].*$/),
          newPassword: z.string().min(5).max(255).regex(/^[A-Za-z].*$/)
     });

}

// Domain Error
export class ErrUser extends Error {

     public constructor(public message: string, public errors: string) {
          super(message);
     }

}

export class ErrUserAlreadyExists extends ErrUser {}

export class ErrUserInvalidCredentials extends ErrUser {}

export class ErrUserIncorrectPassword extends ErrUser {}

export class ErrUserNotFound extends ErrUser {}