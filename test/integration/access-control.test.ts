import supertest, { Response } from "supertest";
import { Task, User } from "@prisma/client";
import { app, prismaClient } from "../../src/server";

const OWNER = { username: "owneruser", email: "owner@example.com", password: "Password123" };
const OTHER = { username: "otheruser", email: "other@example.com", password: "Password123" };

async function registerAndLogin(user: typeof OWNER): Promise<string> {
     await supertest(app).post("/api/v1/users/register").send(user);
     const login: Response = await supertest(app)
          .post("/api/v1/users/login")
          .send({ email: user.email, password: user.password });

     return login.headers["set-cookie"][0];
}

async function cleanUp(): Promise<void> {
     const users: User[] = await prismaClient.user.findMany({
          where: { username: { in: [OWNER.username, OTHER.username, "ownerrenamed"] } }
     });
     const ids: number[] = users.map(user => user.id);

     await prismaClient.task.deleteMany({ where: { user_id: { in: ids } } });
     await prismaClient.user.deleteMany({ where: { id: { in: ids } } });
}

describe("Access control between users", (): void => {

     let ownerCookie: string;
     let otherCookie: string;
     let ownerTask: Task;

     beforeEach(async (): Promise<void> => {
          await cleanUp();
          ownerCookie = await registerAndLogin(OWNER);
          otherCookie = await registerAndLogin(OTHER);

          const create: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", ownerCookie)
               .send({ title: "Owner task", dueDate: "1700000000000", status: "TODO" });

          ownerTask = (await prismaClient.task.findUnique({ where: { id: create.body.data.id } }))!;
     });

     afterEach(async (): Promise<void> => {
          await cleanUp();
     });

     it("should not let another user read the task", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .get(`/api/v1/tasks/${ownerTask.id}`)
               .set("Cookie", otherCookie);

          expect(response.statusCode).toBe(404);
     });

     it("should not let another user update the task", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put(`/api/v1/tasks/${ownerTask.id}`)
               .set("Cookie", otherCookie)
               .send({ title: "Hacked", dueDate: "1" });

          const task: Task | null = await prismaClient.task.findUnique({ where: { id: ownerTask.id } });

          expect(response.statusCode).toBe(404);
          expect(task?.title).toBe("Owner task");
     });

     it("should not let another user delete the task", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .delete(`/api/v1/tasks/${ownerTask.id}`)
               .set("Cookie", otherCookie);

          const task: Task | null = await prismaClient.task.findUnique({ where: { id: ownerTask.id } });

          expect(response.statusCode).toBe(404);
          expect(task).not.toBeNull();
     });

     it("should ignore user_id in the body when creating a task", async (): Promise<void> => {
          const other: User | null = await prismaClient.user.findUnique({ where: { username: OTHER.username } });

          const response: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", ownerCookie)
               .send({ title: "Smuggled", dueDate: "1700000000000", status: "TODO", user_id: other?.id });

          const task: Task | null = await prismaClient.task.findUnique({ where: { id: response.body.data.id } });

          expect(response.statusCode).toBe(200);
          expect(task?.user_id).toBe(ownerTask.user_id);
     });

     it("should ignore user_id in the body when updating a task", async (): Promise<void> => {
          const other: User | null = await prismaClient.user.findUnique({ where: { username: OTHER.username } });

          const response: Response = await supertest(app)
               .put(`/api/v1/tasks/${ownerTask.id}`)
               .set("Cookie", ownerCookie)
               .send({ title: "Updated", dueDate: "1700000000000", user_id: other?.id });

          const task: Task | null = await prismaClient.task.findUnique({ where: { id: ownerTask.id } });

          expect(response.statusCode).toBe(200);
          expect(task?.user_id).toBe(ownerTask.user_id);
     });

     it("should ignore password and id in the body when updating a profile", async (): Promise<void> => {
          const other: User | null = await prismaClient.user.findUnique({ where: { username: OTHER.username } });

          const response: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", ownerCookie)
               .send({ username: "ownerrenamed", password: "hacked", id: other?.id });

          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({ email: OWNER.email, password: OWNER.password });
          const otherAfter: User | null = await prismaClient.user.findUnique({ where: { id: other?.id } });

          expect(response.statusCode).toBe(200);
          expect(response.body.data.username).toBe("ownerrenamed");
          expect(login.statusCode).toBe(200);
          expect(otherAfter?.username).toBe(OTHER.username);
     });

     it("should keep the session valid after changing the username", async (): Promise<void> => {
          await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", ownerCookie)
               .send({ username: "ownerrenamed" });

          const response: Response = await supertest(app)
               .get("/api/v1/users/me")
               .set("Cookie", ownerCookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data.username).toBe("ownerrenamed");
     });

});
