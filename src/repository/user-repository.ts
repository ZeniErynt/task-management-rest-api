import { Prisma, PrismaClient, User } from "@prisma/client";

// True when a write hit a unique constraint, like a username or email that is already taken
function isUniqueViolation(err: unknown): boolean {
     return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
}

export class UserRepository {

     public constructor(private readonly prismaClient: PrismaClient) {}

     public findByEmail(email: string): Promise<User | null> {
          return this.prismaClient.user.findUnique({ where: { email } });
     }

     public findById(id: number): Promise<User | null> {
          return this.prismaClient.user.findUnique({ where: { id } });
     }

     // Returns null when the username or email is already taken
     public async create(data: Prisma.UserCreateInput): Promise<User | null> {
          try {
               return await this.prismaClient.user.create({ data });
          } catch (err) {
               if (isUniqueViolation(err)) {
                    return null;
               }
               throw err;
          }
     }

     // Returns null when the new username or email is already taken
     public async updateProfile(id: number, data: { username?: string; email?: string }): Promise<User | null> {
          try {
               return await this.prismaClient.user.update({ where: { id }, data });
          } catch (err) {
               if (isUniqueViolation(err)) {
                    return null;
               }
               throw err;
          }
     }

     public updatePassword(id: number, password: string): Promise<User> {
          return this.prismaClient.user.update({ where: { id }, data: { password } });
     }

}
