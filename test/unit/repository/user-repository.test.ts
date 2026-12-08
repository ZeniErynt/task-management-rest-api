import { Prisma, PrismaClient } from "@prisma/client";
import { UserRepository } from "../../../src/repository/user-repository";

function uniqueViolation(): Prisma.PrismaClientKnownRequestError {
     return new Prisma.PrismaClientKnownRequestError("Unique constraint failed", { code: "P2002", clientVersion: "5" });
}

describe("UserRepository", (): void => {

     let prismaUser: Record<"findUnique" | "create" | "update", jest.Mock>;
     let userRepository: UserRepository;

     beforeEach((): void => {
          prismaUser = { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() };
          userRepository = new UserRepository({ user: prismaUser } as unknown as PrismaClient);
     });

     it("should find a user by email", async (): Promise<void> => {
          await userRepository.findByEmail("example@example.com");

          expect(prismaUser.findUnique).toHaveBeenCalledWith({ where: { email: "example@example.com" } });
     });

     it("should find a user by id", async (): Promise<void> => {
          await userRepository.findById(1);

          expect(prismaUser.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
     });

     describe("create", (): void => {

          it("should return null when the username or email is already taken", async (): Promise<void> => {
               prismaUser.create.mockRejectedValue(uniqueViolation());

               await expect(userRepository.create({ username: "example", email: "example@example.com", password: "hash" })).resolves.toBeNull();
          });

          it("should let any other database error through", async (): Promise<void> => {
               const error: Error = new Error("Database is down");
               prismaUser.create.mockRejectedValue(error);

               await expect(userRepository.create({ username: "example", email: "example@example.com", password: "hash" })).rejects.toBe(error);
          });

     });

     describe("updateProfile", (): void => {

          it("should update the user with the given id only", async (): Promise<void> => {
               await userRepository.updateProfile(1, { username: "newname" });

               expect(prismaUser.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { username: "newname" } });
          });

          it("should return null when the new username or email is already taken", async (): Promise<void> => {
               prismaUser.update.mockRejectedValue(uniqueViolation());

               await expect(userRepository.updateProfile(1, { email: "taken@example.com" })).resolves.toBeNull();
          });

          it("should let any other database error through", async (): Promise<void> => {
               const error: Error = new Error("Database is down");
               prismaUser.update.mockRejectedValue(error);

               await expect(userRepository.updateProfile(1, { email: "new@example.com" })).rejects.toBe(error);
          });

     });

     it("should update only the password of the given user", async (): Promise<void> => {
          await userRepository.updatePassword(1, "new-hash");

          expect(prismaUser.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { password: "new-hash" } });
     });

});
