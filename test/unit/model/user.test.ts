import { User } from "@prisma/client";
import { ZodError } from "zod";
import { UserRules, toUserResponse } from "../../../src/model/user";

describe("UserRules", (): void => {

     it("should accept a valid register request", (): void => {
          const request = { username: "example", email: "example@example.com", password: "Password123" };

          expect(UserRules.register.parse(request)).toEqual(request);
     });

     it("should reject a register request with invalid fields", (): void => {
          expect(() => UserRules.register.parse({ username: "ab", email: "wrong", password: "1" })).toThrow(ZodError);
     });

     it("should accept any valid email domain", (): void => {
          expect(UserRules.register.parse({ username: "example", email: "example@ui.ac.id", password: "Password123" }).email).toBe("example@ui.ac.id");
     });

     it("should require new passwords to have 8 characters, a letter, and a number", (): void => {
          const register = (password: string) => UserRules.register.parse({ username: "example", email: "example@example.com", password });

          expect(() => register("Pass123")).toThrow(ZodError);
          expect(() => register("Password")).toThrow(ZodError);
          expect(() => register("12345678")).toThrow(ZodError);
          expect(register("123Password").password).toBe("123Password");
     });

     it("should reject new passwords longer than 72 characters", (): void => {
          expect(() => UserRules.changePassword.parse({ currentPassword: "x", newPassword: "a1" + "b".repeat(71) })).toThrow(ZodError);
     });

     it("should not apply the password policy when logging in", (): void => {
          expect(UserRules.login.parse({ email: "example@example.com", password: "old" }).password).toBe("old");
          expect(() => UserRules.login.parse({ email: "example@example.com", password: "" })).toThrow(ZodError);
     });

     it("should strip password and id from an update request", (): void => {
          expect(UserRules.update.parse({ username: "newname", password: "hacked", id: 2 })).toEqual({ username: "newname" });
     });

     it("should require both passwords on change password", (): void => {
          expect(() => UserRules.changePassword.parse({ currentPassword: "Password123" })).toThrow(ZodError);
     });

});

describe("toUserResponse", (): void => {

     it("should not expose the password", (): void => {
          const user: User = { id: 1, username: "example", email: "example@example.com", password: "hash" };

          expect(toUserResponse(user)).toEqual({ id: 1, username: "example", email: "example@example.com" });
     });

});
