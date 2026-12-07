import { User } from "@prisma/client";
import bcrypt from "bcrypt";
import { UserRepository } from "../../../src/repository/user-repository";
import { UserService } from "../../../src/service/user-service";
import { ErrUserAlreadyExists, ErrUserIncorrectPassword, ErrUserInvalidCredentials, ErrUserNotFound } from "../../../src/model/user";

function mockUserRepository(): jest.Mocked<UserRepository> {
     return {
          countByUsernameOrEmail: jest.fn(),
          findByEmail: jest.fn(),
          findById: jest.fn(),
          create: jest.fn(),
          update: jest.fn()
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

          it("should reject when the username or email is already taken", async (): Promise<void> => {
               userRepository.countByUsernameOrEmail.mockResolvedValue(1);

               await expect(userService.register({ username: "example", email: "example@example.com", password: "Password123" }))
                    .rejects.toBeInstanceOf(ErrUserAlreadyExists);
               expect(userRepository.create).not.toHaveBeenCalled();
          });

          it("should store a hashed password and return the user without it", async (): Promise<void> => {
               userRepository.countByUsernameOrEmail.mockResolvedValue(0);
               userRepository.create.mockImplementation(async (data) => ({ id: 1, ...data }) as User);

               const response = await userService.register({ username: "example", email: "example@example.com", password: "Password123" });

               const storedPassword = userRepository.create.mock.calls[0][0].password;
               expect(storedPassword).not.toBe("Password123");
               expect(await bcrypt.compare("Password123", storedPassword)).toBe(true);
               expect(response).toEqual({ id: 1, username: "example", email: "example@example.com" });
          });

     });

     describe("login", (): void => {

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
               expect(userRepository.update).not.toHaveBeenCalled();
          });

          it("should reject when the new username or email belongs to another user", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(user);
               userRepository.countByUsernameOrEmail.mockResolvedValue(1);

               await expect(userService.updateProfile(1, { email: "taken@example.com" })).rejects.toBeInstanceOf(ErrUserAlreadyExists);
               expect(userRepository.countByUsernameOrEmail).toHaveBeenCalledWith(undefined, "taken@example.com", 1);
               expect(userRepository.update).not.toHaveBeenCalled();
          });

          it("should update only the given user id", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(user);
               userRepository.countByUsernameOrEmail.mockResolvedValue(0);
               userRepository.update.mockResolvedValue({ ...user, username: "newname" });

               const response = await userService.updateProfile(1, { username: "newname" });

               expect(userRepository.update).toHaveBeenCalledWith(1, { username: "newname" });
               expect(response.username).toBe("newname");
          });

     });

     describe("changePassword", (): void => {

          beforeEach((): void => {
               userRepository.findById.mockResolvedValue(user);
          });

          it("should reject when the user no longer exists", async (): Promise<void> => {
               userRepository.findById.mockResolvedValue(null);

               await expect(userService.changePassword(1, { currentPassword: "Password123", newPassword: "NewPass123" }))
                    .rejects.toBeInstanceOf(ErrUserNotFound);
               expect(userRepository.update).not.toHaveBeenCalled();
          });

          it("should reject when the current password is wrong", async (): Promise<void> => {
               await expect(userService.changePassword(1, { currentPassword: "WrongPassword", newPassword: "NewPass123" }))
                    .rejects.toBeInstanceOf(ErrUserIncorrectPassword);
               expect(userRepository.update).not.toHaveBeenCalled();
          });

          it("should store the new password hashed", async (): Promise<void> => {
               userRepository.update.mockResolvedValue(user);

               await userService.changePassword(1, { currentPassword: "Password123", newPassword: "NewPass123" });

               const [userId, data] = userRepository.update.mock.calls[0];
               expect(userId).toBe(1);
               expect(await bcrypt.compare("NewPass123", data.password as string)).toBe(true);
          });

     });

});
