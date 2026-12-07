import { Prisma, PrismaClient, User } from "@prisma/client";

export class UserRepository {

     public constructor(private readonly prismaClient: PrismaClient) {}

     // Counts users, other than excludeUserId, that already use the given username or email
     public countByUsernameOrEmail(username?: string, email?: string, excludeUserId?: number): Promise<number> {
          const conditions: Prisma.UserWhereInput[] = [];
          if (username) conditions.push({ username });
          if (email) conditions.push({ email });

          return this.prismaClient.user.count({
               where: { OR: conditions, NOT: excludeUserId ? { id: excludeUserId } : undefined }
          });
     }

     public findByEmail(email: string): Promise<User | null> {
          return this.prismaClient.user.findUnique({ where: { email } });
     }

     public findById(id: number): Promise<User | null> {
          return this.prismaClient.user.findUnique({ where: { id } });
     }

     public create(data: Prisma.UserCreateInput): Promise<User> {
          return this.prismaClient.user.create({ data });
     }

     public update(id: number, data: Prisma.UserUpdateInput): Promise<User> {
          return this.prismaClient.user.update({ where: { id }, data });
     }

}
