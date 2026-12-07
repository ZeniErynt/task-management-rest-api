import { PrismaClient } from "@prisma/client";
import { UserRepository } from "../../../src/repository/user-repository";

describe("UserRepository", (): void => {

     let prismaUser: Record<"count" | "findFirst" | "findUnique" | "create" | "update", jest.Mock>;
     let userRepository: UserRepository;

     beforeEach((): void => {
          prismaUser = { count: jest.fn(), findFirst: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() };
          userRepository = new UserRepository({ user: prismaUser } as unknown as PrismaClient);
     });

     it("should count users by username", async (): Promise<void> => {
          await userRepository.countByUsername("example");

          expect(prismaUser.count).toHaveBeenCalledWith({ where: { username: "example" } });
     });

     it("should find a user by email", async (): Promise<void> => {
          await userRepository.findByEmail("example@example.com");

          expect(prismaUser.findFirst).toHaveBeenCalledWith({ where: { email: "example@example.com" } });
     });

     it("should find a user by id", async (): Promise<void> => {
          await userRepository.findById(1);

          expect(prismaUser.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
     });

     it("should update the user with the given id only", async (): Promise<void> => {
          await userRepository.update(1, { username: "newname" });

          expect(prismaUser.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { username: "newname" } });
     });

});
