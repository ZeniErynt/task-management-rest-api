import { Status, Task, User } from '@prisma/client';
import { prismaClient } from '../../src/server';
import bcrypt from 'bcrypt';

export class TestUtil {

     public static async createTestUser(): Promise<void> {
          await prismaClient.user.create({
               data: { 
                    username: "example", email: "example@example.com", 
                    password: await bcrypt.hash("Password123", 10) 
               }
          });
     }

     public static async deleteTestUser(): Promise<void> {
          await prismaClient.user.deleteMany({
               where: { username: { in: ["example", "newusername"] } }
          });
     }

     public static async getUserTest(): Promise<User | null> {
          return prismaClient.user.findUnique({
               where: { username: "example" }
          });
     }

     // Tasks are one minute overdue unless a dueDate is given
     public static async createTestTasks(userId: number, status: Status = "COMPLETED", dueDate: Date = new Date(Date.now() - 60_000)): Promise<void> {
          await prismaClient.task.create({
               data: {
                    title: "Task 1",
                    description: "Description of Task 1",
                    dueDate: dueDate,
                    status: status,
                    user_id: userId
               }
          });
     }

     public static async deleteTestTask(): Promise<void> {
          await prismaClient.task.deleteMany({
               where: { title: "Task 1" }
          });
     }

     public static async getTaskTest(): Promise<Task | null> {
          return prismaClient.task.findFirst({
               where: { title: "Task 1"}
          });
     }

}