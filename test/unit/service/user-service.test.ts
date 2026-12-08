import bcrypt from "bcrypt";
import { UserRepository } from "../../../src/repository/user-repository";
import { UserService } from "../../../src/service/user-service";
import { User } from "@prisma/client";
import { UserRegisterRequest, UserUpdateRequest, ErrUserAlreadyExists, ErrUserInvalidRequest, ErrUserIncorrectPassword, ErrUserInvalidCredentials, ErrUserNotFound } from "../../../src/model/user";

function mockUserRepository(): jest.Mocked<UserRepository> {
     return {
          findByEmail: jest.fn(),
          findById: jest.fn(),
          create: jest.fn(),
          updateProfile: jest.fn(),
          updatePassword: jest.fn()
     } as unknown as jest.Mocked<UserRepository>;
}

describe("UserService", (): void => {

     let user: User;
     let userRepository: jest.Mocked<UserRepository>;
     let userService: UserService;

     beforeAll(async (): Promise<void> => {
          user = { id: 1, username: "example", email: "example@example.com", password: await bcrypt.hash("Password123", 4) };
     });

     beforeEach((): void => {
          userRepository = mockUserRepository();
          userService = new UserService(userRepository);
     });

     describe("register", (): void => {

          it("should store a hashed password and return the user without it", async (): Promise<void> => {
               userRepository.create.mockImplementation(async (data) => ({ id: 1, ...data }) as User);

               const response = await userService.register({ username: "example", email: "example@example.com", password: "Password123" });

               const storedPassword = userRepository.create.mock.calls[0][0].password;
               expect(storedPassword).not.toBe("Password123");
               expect(await bcrypt.compare("Password123", storedPassword)).toBe(true);
               expect(response).toEqual({ id: 1, username: "example", email: "example@example.com" });
          });

     });

     describe("register validation", (): void => {

          it("should drop fields that are not part of the request", async (): Promise<void> => {
               userRepository.create.mockImplementation(async (data) => ({ id: 1, ...data }) as User);
               const body = { username: "example", email: "example@example.com", password: "Password123", id: 99 } as UserRegisterRequest;

               await userService.register(body);

               expect(userRepository.create.mock.calls[0][0]).not.toHaveProperty("id");
          });

          it("should reject invalid data before touching the repository", async (): Promise<void> => {
               await expect(userService.register({ username: "a", email: "wrong", password: "1" })).rejects.toBeInstanceOf(ErrUserInvalidRequest);
               expect(userRepository.create).not.toHaveBeenCalled();
          });

     });

     describe("register duplicates", (): void => {

          it("should reject when the username or email is already taken", async (): Promise<void> => {
               userRepository.create.mockResolvedValue(null);

               await expect(userService.register({ username: "example", email: "example@example.com", password: "Password123" }))
                    .rejects.toBeInstanceOf(ErrUserAlreadyExists);
          });

     });

     describe("login", (): void => {

          it("should reject invalid data before touching the repository", async (): Promise<void> => {
               await expect(userService.login({ email: "", password: "" })).rejects.toBeInstanceOf(ErrUserInvalidRequest);
               expect(userRepository.findByEmail).not.toHaveBeenCalled();
          });

          it("should reject when the email is not registered", async (): Promise<void> => {
               userRepository.findByEmail.mockResolvedValue(null);

               await expect(userService.login({ email: "nobody@example.com", password: "Password123" }))
                    .rejects.toBeInstanceOf(ErrUserInvalidCredentials);
          });

          it("should reject when the password is wrong", async (): Promise<void> => {
               userRepository.findByEmail.mockResolvedValue(user);

               await expect(userService.login({ email: "example@example.com", password: "WrongPassword" }))
                    .rejects.toBeInstanceOf(ErrUserInvalidCredentials);
          });

          it("should return the user when credentials are valid", async (): Promise<void> => {
               userRepository.findByEmail.mockResolvedValue(user);

               await expect(userService.login({ email: "example@example.com", password: "Password123" }))
                    .resolves.toEqual({ id: 1, username: "example", email: "example@example.com" });
          });

     });

     describe("getProfile", (): void => {

          it("should reject when the user no longer exists", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(null);

               await expect(userService.getProfile(1)).rejects.toBeInstanceOf(ErrUserNotFound);
          });

          it("should return the user without the password", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(user);

               await expect(userService.getProfile(1))
                    .resolves.toEqual({ id: 1, username: "example", email: "example@example.com" });
               expect(userRepository.findById).toHaveBeenCalledWith(1);
          });

     });

     describe("updateProfile", (): void => {

          it("should reject when the user no longer exists", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(null);

               await expect(userService.updateProfile(1, { username: "newname" })).rejects.toBeInstanceOf(ErrUserNotFound);
               expect(userRepository.updateProfile).not.toHaveBeenCalled();
          });

          it("should reject when the new username or email is already taken", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(user);
               userRepository.updateProfile.mockResolvedValue(null);

               await expect(userService.updateProfile(1, { email: "taken@example.com" })).rejects.toBeInstanceOf(ErrUserAlreadyExists);
          });

          it("should never let a password slip into a profile update", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(user);
               userRepository.updateProfile.mockResolvedValue(user);

               await userService.updateProfile(1, { username: "newname", password: "Hacked123" } as UserUpdateRequest);

               expect(userRepository.updateProfile).toHaveBeenCalledWith(1, { username: "newname" });
          });

          it("should update only the given user id", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(user);
               userRepository.updateProfile.mockResolvedValue({ ...user, username: "newname" });

               const response = await userService.updateProfile(1, { username: "newname" });

               expect(userRepository.updateProfile).toHaveBeenCalledWith(1, { username: "newname" });
               expect(response.username).toBe("newname");
          });

     });

     describe("changePassword", (): void => {

          beforeEach((): void => {
               userRepository.findById.mockResolvedValue(user);
          });

          it("should reject a new password that breaks the policy before touching the repository", async (): Promise<void> => {
               await expect(userService.changePassword(1, { currentPassword: "Password123", newPassword: "short" }))
                    .rejects.toBeInstanceOf(ErrUserInvalidRequest);
               expect(userRepository.updatePassword).not.toHaveBeenCalled();
          });

          it("should reject when the user no longer exists", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(null);

               await expect(userService.changePassword(1, { currentPassword: "Password123", newPassword: "NewPass123" }))
                    .rejects.toBeInstanceOf(ErrUserNotFound);
               expect(userRepository.updatePassword).not.toHaveBeenCalled();
          });

          it("should reject when the current password is wrong", async (): Promise<void> => {
               await expect(userService.changePassword(1, { currentPassword: "WrongPassword", newPassword: "NewPass123" }))
                    .rejects.toBeInstanceOf(ErrUserIncorrectPassword);
               expect(userRepository.updatePassword).not.toHaveBeenCalled();
          });

          it("should store the new password hashed", async (): Promise<void> => {
               userRepository.updatePassword.mockResolvedValue(user);

               await userService.changePassword(1, { currentPassword: "Password123", newPassword: "NewPass123" });

               const [userId, password] = userRepository.updatePassword.mock.calls[0];
               expect(userId).toBe(1);
               expect(await bcrypt.compare("NewPass123", password)).toBe(true);
          });

     });

});
