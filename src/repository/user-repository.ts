import { Prisma, PrismaClient, User } from "@prisma/client";

export class UserRepository {

     public constructor(private readonly prismaClient: PrismaClient) {}

     public countByUsername(username: string): Promise<number> {
          return this.prismaClient.user.count({ where: { username } });
     }

     public findByEmail(email: string): Promise<User | null> {
          return this.prismaClient.user.findFirst({ where: { email } });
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
