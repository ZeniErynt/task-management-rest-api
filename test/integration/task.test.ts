import supertest, { Response } from "supertest";
import { Status, Task, User } from "@prisma/client";
import { TestUtil } from "./test-util";
import { app } from "../../src/server";
import { TaskResponse } from "../../src/model/task";

const HOUR: number = 60 * 60 * 1000;
const INVALID_COOKIE: string = "login=invalid-token";

let user: User;
let cookie: string;

beforeEach(async (): Promise<void> => {
     user = await TestUtil.createTestUser();
     cookie = await TestUtil.login();
});

afterEach(async (): Promise<void> => {
     await TestUtil.deleteTestUser();
});

describe("POST /api/v1/tasks", (): void => {

     it("should create a task", async (): Promise<void> => {
          const dueDate: number = Date.now() + HOUR;

          const response: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", cookie)
               .send({ title: "Task 1", description: "Description of Task 1", dueDate: String(dueDate), status: "TODO" });

          expect(response.statusCode).toBe(201);
          expect(response.body.data).toEqual({
               id: expect.any(Number), title: "Task 1", description: "Description of Task 1", dueDate, status: "TODO"
          });
     });

     it("should accept dueDate as an ISO date and return it as epoch milliseconds", async (): Promise<void> => {
          const dueDate: Date = new Date("2030-01-01T00:00:00.000Z");

          const response: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", cookie)
               .send({ title: "Task 1", dueDate: dueDate.toISOString(), status: "TODO" });

          expect(response.statusCode).toBe(201);
          expect(response.body.data.dueDate).toBe(dueDate.getTime());
          expect(response.body.data.description).toBeNull();
     });

     it("should reject invalid data", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", cookie)
               .send({ title: "", description: "", dueDate: "", status: "DONE" });

          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe("Title, description, dueDate, or status is invalid");
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", INVALID_COOKIE)
               .send({ title: "Task 1", dueDate: String(Date.now()), status: "TODO" });

          expect(response.statusCode).toBe(401);
     });

});

describe("GET /api/v1/tasks", (): void => {

     it("should return every task of the user", async (): Promise<void> => {
          await TestUtil.createTestTask(user.id);
          await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app).get("/api/v1/tasks").set("Cookie", cookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toHaveLength(2);
     });

     it("should return an empty list when the user has no tasks", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/tasks").set("Cookie", cookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toEqual([]);
     });

     it("should sort every task by due date, including future ones", async (): Promise<void> => {
          await TestUtil.createTestTask(user.id, "TODO", new Date(Date.now() + HOUR));
          await TestUtil.createTestTask(user.id, "TODO", new Date(Date.now() - 2 * HOUR));
          await TestUtil.createTestTask(user.id, "TODO", new Date(Date.now() - HOUR));

          const asc: Response = await supertest(app).get("/api/v1/tasks").query({ order: "asc" }).set("Cookie", cookie);
          const desc: Response = await supertest(app).get("/api/v1/tasks").query({ order: "desc" }).set("Cookie", cookie);

          const ascDueDates: number[] = asc.body.data.map((task: TaskResponse) => task.dueDate);
          const descDueDates: number[] = desc.body.data.map((task: TaskResponse) => task.dueDate);
          expect(ascDueDates).toHaveLength(3);
          expect(ascDueDates).toEqual([...ascDueDates].sort((a, b) => a - b));
          expect(descDueDates).toEqual([...ascDueDates].reverse());
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/tasks").set("Cookie", INVALID_COOKIE);

          expect(response.statusCode).toBe(401);
     });

});

describe("GET /api/v1/tasks/:taskId", (): void => {

     it("should return the task", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app).get(`/api/v1/tasks/${task.id}`).set("Cookie", cookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toEqual({
               id: task.id, title: "Task 1", description: "Description of Task 1", dueDate: task.dueDate.getTime(), status: "TODO"
          });
     });

     it("should answer 404 to an id that does not exist", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app).get(`/api/v1/tasks/${task.id + 1}`).set("Cookie", cookie);

          expect(response.statusCode).toBe(404);
          expect(response.body.message).toBe("Task not found");
     });

     it("should answer 404 to an id that is not a number", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/tasks/abc").set("Cookie", cookie);

          expect(response.statusCode).toBe(404);
          expect(response.body.message).toBe("Route GET /api/v1/tasks/abc not found");
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app).get(`/api/v1/tasks/${task.id}`).set("Cookie", INVALID_COOKIE);

          expect(response.statusCode).toBe(401);
     });

});

describe("PUT /api/v1/tasks/:taskId", (): void => {

     it("should update the task", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);
          const dueDate: number = Date.now() + HOUR;

          const response: Response = await supertest(app)
               .put(`/api/v1/tasks/${task.id}`)
               .set("Cookie", cookie)
               .send({ title: "Updated Task 1", description: "New description", dueDate, status: "PROGRESS" });

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toEqual({
               id: task.id, title: "Updated Task 1", description: "New description", dueDate, status: "PROGRESS"
          });
     });

     it("should update a single field and keep the others", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app)
               .put(`/api/v1/tasks/${task.id}`)
               .set("Cookie", cookie)
               .send({ status: "COMPLETED" });

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toMatchObject({ title: "Task 1", dueDate: task.dueDate.getTime(), status: "COMPLETED" });
     });

     it("should answer 404 to an id that does not exist", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app)
               .put(`/api/v1/tasks/${task.id + 1}`)
               .set("Cookie", cookie)
               .send({ title: "Updated Task 1" });

          expect(response.statusCode).toBe(404);
     });

     it("should reject invalid data", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app)
               .put(`/api/v1/tasks/${task.id}`)
               .set("Cookie", cookie)
               .send({ title: "", dueDate: "", status: "" });

          expect(response.statusCode).toBe(400);
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app)
               .put(`/api/v1/tasks/${task.id}`)
               .set("Cookie", INVALID_COOKIE)
               .send({ title: "Updated Task 1" });

          expect(response.statusCode).toBe(401);
     });

});

describe("DELETE /api/v1/tasks/:taskId", (): void => {

     it("should delete the task and return it", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app).delete(`/api/v1/tasks/${task.id}`).set("Cookie", cookie);
          const afterDelete: Response = await supertest(app).get(`/api/v1/tasks/${task.id}`).set("Cookie", cookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data.id).toBe(task.id);
          expect(afterDelete.statusCode).toBe(404);
     });

     it("should answer 404 to an id that does not exist", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app).delete(`/api/v1/tasks/${task.id + 1}`).set("Cookie", cookie);

          expect(response.statusCode).toBe(404);
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const task: Task = await TestUtil.createTestTask(user.id);

          const response: Response = await supertest(app).delete(`/api/v1/tasks/${task.id}`).set("Cookie", INVALID_COOKIE);

          expect(response.statusCode).toBe(401);
     });

});

describe("GET /api/v1/tasks/filter", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestTask(user.id, "TODO");
          await TestUtil.createTestTask(user.id, "PROGRESS");
          await TestUtil.createTestTask(user.id, "PROGRESS");
          await TestUtil.createTestTask(user.id, "COMPLETED");
     });

     it.each([["TODO", 1], ["PROGRESS", 2], ["COMPLETED", 1]])("should return only %s tasks", async (status: string, count: number): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/tasks/filter").query({ status }).set("Cookie", cookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toHaveLength(count);
          expect(response.body.data.every((task: TaskResponse) => task.status === status)).toBe(true);
     });

     it("should accept a lowercase status", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/tasks/filter").query({ status: "progress" }).set("Cookie", cookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toHaveLength(2);
     });

     it("should reject an unknown or missing status", async (): Promise<void> => {
          const unknown: Response = await supertest(app).get("/api/v1/tasks/filter").query({ status: "DONE" }).set("Cookie", cookie);
          const missing: Response = await supertest(app).get("/api/v1/tasks/filter").set("Cookie", cookie);

          expect(unknown.statusCode).toBe(400);
          expect(unknown.body.message).toBe("Status must be TODO, PROGRESS, or COMPLETED");
          expect(missing.statusCode).toBe(400);
     });

});

describe("GET /api/v1/tasks/assign", (): void => {

     it.each<Status>(["TODO", "PROGRESS"])("should assign an overdue %s task", async (status: Status): Promise<void> => {
          await TestUtil.createTestTask(user.id, status);

          const response: Response = await supertest(app).get("/api/v1/tasks/assign").set("Cookie", cookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data.status).toBe(status);
     });

     it("should assign the most overdue task that is not completed", async (): Promise<void> => {
          await TestUtil.createTestTask(user.id, "PROGRESS", new Date(Date.now() - 2 * HOUR));
          const mostOverdue: Task = await TestUtil.createTestTask(user.id, "TODO", new Date(Date.now() - 3 * HOUR));
          await TestUtil.createTestTask(user.id, "COMPLETED", new Date(Date.now() - 4 * HOUR));

          const response: Response = await supertest(app).get("/api/v1/tasks/assign").set("Cookie", cookie);

          expect(response.statusCode).toBe(200);
          expect(response.body.data.id).toBe(mostOverdue.id);
     });

     it("should answer 404 when only completed or future tasks exist", async (): Promise<void> => {
          await TestUtil.createTestTask(user.id, "COMPLETED");
          await TestUtil.createTestTask(user.id, "TODO", new Date(Date.now() + HOUR));

          const response: Response = await supertest(app).get("/api/v1/tasks/assign").set("Cookie", cookie);

          expect(response.statusCode).toBe(404);
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/tasks/assign").set("Cookie", INVALID_COOKIE);

          expect(response.statusCode).toBe(401);
     });

});
