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
// New passwords: 8 to 72 characters (bcrypt ignores anything after 72 bytes) with a letter and a number.
// Existing passwords are only compared with the stored hash, so they are not checked against that policy.
export class UserRules {

     public static readonly register: ZodType<UserRegisterRequest> = z.object({
          username: z.string().min(5).max(255),
          email: z.string().email().max(255),
          password: z.string()
               .min(8)
               .max(72)
               .regex(/[A-Za-z]/, "Password must contain a letter")
               .regex(/[0-9]/, "Password must contain a number")
     });

     public static readonly login: ZodType<UserLoginRequest> = z.object({
          email: z.string().email().max(255),
          password: z.string().min(1).max(255)
     });

     public static readonly update: ZodType<UserUpdateRequest> = z.object({
          username: z.string().min(5).max(255).optional(),
          email: z.string().email().max(255).optional()
     });

     public static readonly changePassword: ZodType<UserChangePasswordRequest> = z.object({
          currentPassword: z.string().min(1).max(255),
          newPassword: z.string()
               .min(8)
               .max(72)
               .regex(/[A-Za-z]/, "Password must contain a letter")
               .regex(/[0-9]/, "Password must contain a number")
     });

}

// Domain Error
export class ErrUser extends Error {}

export class ErrUserInvalidRequest extends ErrUser {}

export class ErrUserAlreadyExists extends ErrUser {}

export class ErrUserInvalidCredentials extends ErrUser {}

export class ErrUserIncorrectPassword extends ErrUser {}

export class ErrUserNotFound extends ErrUser {}