import { Status, Task, User } from '@prisma/client';
import supertest from 'supertest';
import bcrypt from 'bcrypt';
import { app, prismaClient } from '../../src/server';

export const TEST_USER = { username: "example", email: "example@example.com", password: "Password123" };

export class TestUtil {

     public static async createTestUser(): Promise<User> {
          return prismaClient.user.create({
               data: {
                    username: TEST_USER.username,
                    email: TEST_USER.email,
                    password: await bcrypt.hash(TEST_USER.password, 4)
               }
          });
     }

     // Removes the test users together with their tasks, so no test leaves data behind
     public static async deleteTestUser(): Promise<void> {
          const usernames: string[] = [TEST_USER.username, "newusername"];

          await prismaClient.task.deleteMany({ where: { user: { username: { in: usernames } } } });
          await prismaClient.user.deleteMany({ where: { username: { in: usernames } } });
     }

     // Logs in through the API and returns the login cookie to send with the next requests
     public static async login(email: string = TEST_USER.email, password: string = TEST_USER.password): Promise<string> {
          const response = await supertest(app).post("/api/v1/users/login").send({ email, password });

          return response.headers["set-cookie"][0];
     }

     // Tasks are one minute overdue unless a dueDate is given
     public static async createTestTask(userId: number, status: Status = "TODO", dueDate: Date = new Date(Date.now() - 60_000)): Promise<Task> {
          return prismaClient.task.create({
               data: { title: "Task 1", description: "Description of Task 1", dueDate, status, user_id: userId }
          });
     }

}
