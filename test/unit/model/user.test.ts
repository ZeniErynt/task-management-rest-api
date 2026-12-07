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

     it("should reject a password that does not start with a letter", (): void => {
          expect(() => UserRules.login.parse({ email: "example@example.com", password: "123Password" })).toThrow(ZodError);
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
