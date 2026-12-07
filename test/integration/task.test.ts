import { app } from '../../src/server';
import supertest, { Response } from "supertest";
import { TestUtil } from "./test-util";
import { Task, User } from '@prisma/client';
import { TaskResponse } from '../../src/model/task';

describe("Test create Task operation -> Post /api/v1/tasks", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should to be able a new task", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const create: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", `${token}`)
               .send({
                    title: "Task 1",
                    description: "Description of Task 1",
                    dueDate: String(Date.now()),
                    status: "TODO"
               });

          console.info(create.body);

          expect(create.statusCode).toBe(200);
          expect(create.body.success).toBeTruthy();
          expect(create.body.message).toBeDefined();
          expect(create.body.data.id).toBeDefined();
          expect(create.body.data.title).toBeDefined();
          expect(create.body.data.description).toBeDefined();
          expect(create.body.data.dueDate).toBeDefined();
          expect(create.body.data.status).toBeDefined();
          expect(create.body.errors.message).toBeUndefined();
     });

     it("should reject if data is invalid, create task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const create: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", `${token}`)
               .send({
                    title: "",
                    description: "",
                    dueDate: "",
                    status: ""
               });

          console.info(create.body);

          expect(create.statusCode).toBe(400);
          expect(create.body.success).toBeFalsy();
          expect(create.body.message).toBeDefined();
          expect(create.body.errors).toBeDefined();
          expect(create.body.data.data).toBeUndefined()
     });

     it("should reject if token is invalid, create task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const create: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", `salah`)
               .send({
                    title: "Task 1",
                    description: "Description of Task 1",
                    dueDate: String(Date.now()),
                    status: "TODO"
               });

          console.info(create.body);

          expect(create.statusCode).toBe(401);
          expect(create.body.success).toBeFalsy();
          expect(create.body.message).toBeDefined();
          expect(create.body.errors).toBeDefined();
          expect(create.body.data.data).toBeUndefined();
     });

});

describe("Test get all tasks operation -> GET /api/v1/users/:userId(\\d+)/tasks", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();

          const getUser: User | null = await TestUtil.getUserTest();
          for (let i = 1; i <= 10; i++) {
               await TestUtil.createTestTasks(getUser?.id!);
          }
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should to be able get all tasks operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const get: Response = await supertest(app)
               .get(`/api/v1/tasks`)
               .set("Cookie", `${token}`);

          console.info(get.body);

          expect(get.statusCode).toBe(200);
          expect(get.body.success).toBeTruthy();
          expect(get.body.message).toBeDefined();
          expect(get.body.data).toHaveLength(10);
          expect(get.body.errors.error).toBeUndefined();
     });

     it("should return an empty list if the user has no tasks, get all operation", async (): Promise<void> => {
          await TestUtil.deleteTestTask();

          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const get: Response = await supertest(app)
               .get(`/api/v1/tasks`)
               .set("Cookie", `${token}`);

          console.info(get.body);

          expect(get.statusCode).toBe(200);
          expect(get.body.success).toBeTruthy();
          expect(get.body.data).toEqual([]);
     });

     it("should reject if token is invalid, get all task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getUser: User | null = await TestUtil.getUserTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const get: Response = await supertest(app)
               .get(`/api/v1/tasks`)
               .set("Cookie", `salah`);

          console.info(get.body);

          expect(get.statusCode).toBe(401);
          expect(get.body.success).toBeFalsy();
          expect(get.body.message).toBeDefined();
          expect(get.body.errors).toBeDefined();
          expect(get.body.data.data).toBeUndefined();
     });

});

describe("Test get task by ID operations -> GET /api/v1/tasks/:taksId(\\d+)", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();

          const getUser: User | null = await TestUtil.getUserTest();
          await TestUtil.createTestTasks(getUser?.id!);
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should can get task by ID", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const getByID: Response = await supertest(app)
               .get(`/api/v1/tasks/${getTask?.id}`)
               .set("Cookie", `${token}`)

          console.info(getByID.body);

          expect(getByID.statusCode).toBe(200);
          expect(getByID.body.success).toBeTruthy();
          expect(getByID.body.message).toBeDefined();
          expect(getByID.body.data.id).toBeDefined();
          expect(getByID.body.data.title).toBeDefined();
          expect(getByID.body.data.description).toBeDefined();
          expect(getByID.body.data.dueDate).toBeDefined();
          expect(getByID.body.data.status).toBeDefined();
          expect(getByID.body.errors.error).toBeUndefined();
     });

     it("should reject if token is invalid, get by id operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          if (getTask) {
               const getByID: Response = await supertest(app)
                    .get(`/api/v1/tasks/${getTask?.id}`)
                    .set("Cookie", `SALAH`)

               console.info(getByID.body);

               expect(getByID.statusCode).toBe(401);
               expect(getByID.body.success).toBeFalsy();
               expect(getByID.body.message).toBeDefined();
               expect(getByID.body.errors).toBeDefined();
               expect(getByID.body.data.data).toBeUndefined();
          }
     });

     it("should reject if token is invalid, get by id operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          if (getTask) {
               const getByID: Response = await supertest(app)
               .get(`/api/v1/tasks/${getTask?.id + 1}`)
               .set("Cookie", `${token}`)

               console.info(getByID.body);

               expect(getByID.statusCode).toBe(404);
               expect(getByID.body.success).toBeFalsy();
               expect(getByID.body.message).toBeDefined();
               expect(getByID.body.errors).toBeDefined();
               expect(getByID.body.data.data).toBeUndefined();
          }
     });

});

describe("Test update task operation -> PUT /api/v1/tasks/:taskId(\\d+)", (): void => {
     
     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();

          const getUser: User | null = await TestUtil.getUserTest();
          await TestUtil.createTestTasks(getUser?.id!);
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should can updated data task by ID", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const update: Response = await supertest(app)
               .put(`/api/v1/tasks/${getTask?.id}`)
               .set("Cookie", `${token}`)
               .send({
                    title: "Task 1",
                    description: "New decscripton of Task 1",
                    dueDate: String(Date.now()),
                    status: "PROGRESS"
               });

          console.info(update.body);

          expect(update.statusCode).toBe(200);
          expect(update.body.success).toBeTruthy();
          expect(update.body.message).toBeDefined();
          expect(update.body.data.id).toBeDefined();
          expect(update.body.data.title).toBeDefined();
          expect(update.body.data.description).toBeDefined();
          expect(update.body.data.dueDate).toBeDefined();
          expect(update.body.data.status).toBeDefined();
          expect(update.body.errors.error).toBeUndefined();
     });

     it("should reject if task id is invaldi, update task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          if (getTask) {
               const update: Response = await supertest(app)
                    .put(`/api/v1/tasks/${getTask?.id + 1}`)
                    .set("Cookie", `${token}`)
                    .send({
                         title: "Task 1",
                         description: "New decscripton of Task 1",
                         dueDate: String(Date.now()),
                         status: "PROGRESS"
                    });

               console.info(update.body);

               expect(update.statusCode).toBe(404);
               expect(update.body.success).toBeFalsy();
               expect(update.body.message).toBeDefined();
               expect(update.body.errors).toBeDefined();
               expect(update.body.data.data).toBeUndefined()
          }
     });

     it("should reject if data is invalid, update task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          if (getTask) {
               const update: Response = await supertest(app)
                    .put(`/api/v1/tasks/${getTask?.id + 1}`)
                    .set("Cookie", `${token}`)
                    .send({
                         title: "",
                         description: "",
                         dueDate: "",
                         status: ""
                    });

               console.info(update.body);

               expect(update.statusCode).toBe(400);
               expect(update.body.success).toBeFalsy();
               expect(update.body.message).toBeDefined();
               expect(update.body.errors).toBeDefined();
               expect(update.body.data.data).toBeUndefined();
          }
     });

     it("should reject if token invalid, update task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          if (getTask) {
               const update: Response = await supertest(app)
                    .put(`/api/v1/tasks/${getTask?.id}`)
                    .set("Cookie", `salah`)
                    .send({
                         title: "Task 1",
                         description: "New decscripton of Task 1",
                         dueDate: String(Date.now()),
                         status: "PROGRESS"
                    });

               console.info(update.body);

               expect(update.statusCode).toBe(401);
               expect(update.body.success).toBeFalsy();
               expect(update.body.message).toBeDefined();
               expect(update.body.errors).toBeDefined();
               expect(update.body.data.data).toBeUndefined();
          }
     });

});

describe("Test delete Task operation -> DELETE /api/v1/tasks/:taskId(\\d+)", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();

          const getUser: User | null = await TestUtil.getUserTest();
          await TestUtil.createTestTasks(getUser?.id!)
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should to be able delete Task", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const remove: Response = await supertest(app)
               .delete(`/api/v1/tasks/${getTask?.id}`)
               .set("Cookie", `${token}`)

          console.info(remove.body);

          expect(remove.statusCode).toBe(200);
          expect(remove.body.success).toBeTruthy();
          expect(remove.body.message).toBeDefined();
          expect(remove.body.data).toBeDefined();
          expect(remove.body.errors.error).toBeUndefined();
     });

     it("should reject if task id invalid, delete task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          if (getTask) {
               const remove: Response = await supertest(app)
                    .delete(`/api/v1/tasks/${getTask?.id + 1}`)
                    .set("Cookie", `${token}`)

               console.info(remove.body);

               expect(remove.statusCode).toBe(404);
               expect(remove.body.success).toBeFalsy();
               expect(remove.body.message).toBeDefined();
               expect(remove.body.errors).toBeDefined();
               expect(remove.body.data.data).toBeUndefined();
          }
     });

     it("should reject if token is invalid, delete task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];
          const getTask: Task | null = await TestUtil.getTaskTest();

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          if (getTask) {
               const remove: Response = await supertest(app)
                    .delete(`/api/v1/tasks/${getTask?.id + 1}`)
                    .set("Cookie", `salah`)

               console.info(remove.body);

               expect(remove.statusCode).toBe(401);
               expect(remove.body.success).toBeFalsy();
               expect(remove.body.message).toBeDefined();
               expect(remove.body.errors).toBeDefined();
               expect(remove.body.data.data).toBeUndefined();
          }
     });

});

describe("Test filter Task operation, GET -> /api/v1/task/filter", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();

          const getUser: User | null = await TestUtil.getUserTest();
          for (const status of ["TODO", "PROGRESS", "COMPLETED"] as const) {
               for (let i = 1; i <= 10; i++) {
                    await TestUtil.createTestTasks(getUser?.id!, status);
               }
          }
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should to be able a filter task by status TODO", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const filter: Response = await supertest(app)
               .get("/api/v1/tasks/filter")
               .query({ status: "TODO"})
               .set("Cookie", `${token}`)

          console.info(filter.body);

          expect(filter.statusCode).toBe(200);
          expect(filter.body.success).toBeTruthy();
          expect(filter.body.message).toBeDefined();
          expect(filter.body.data).toHaveLength(10);
          expect(filter.body.errors.error).toBeUndefined();
     });

     it("should to be able a filter task by status PROGRESS", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const filter: Response = await supertest(app)
               .get("/api/v1/tasks/filter")
               .query({ status: "PROGRESS"})
               .set("Cookie", `${token}`)

          console.info(filter.body);

          expect(filter.statusCode).toBe(200);
          expect(filter.body.success).toBeTruthy();
          expect(filter.body.message).toBeDefined();
          expect(filter.body.data).toHaveLength(10);
          expect(filter.body.errors.error).toBeUndefined();
     });

     it("should to be able a filter task by status COMPLETED", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const filter: Response = await supertest(app)
               .get("/api/v1/tasks/filter")
               .query({ status: "COMPLETED"})
               .set("Cookie", `${token}`)

          console.info(filter.body);

          expect(filter.statusCode).toBe(200);
          expect(filter.body.success).toBeTruthy();
          expect(filter.body.message).toBeDefined();
          expect(filter.body.data).toHaveLength(10);
          expect(filter.body.errors.error).toBeUndefined();
          
     });

     it("should reject if data query is invalid", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const filter: Response = await supertest(app)
               .get("/api/v1/tasks/filter")
               .query({ status: "SALAH"})
               .set("Cookie", `${token}`)

          console.info(filter.body);

          expect(filter.statusCode).toBe(400);
          expect(filter.body.success).toBeFalsy();
          expect(filter.body.message).toBeDefined();
          expect(filter.body.errors).toBeDefined();
          expect(filter.body.data.data).toBeUndefined();
     });

});

describe("Test sorting Task operation -> GET /api/v1/tasks", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();

          for (let i = 1; i <= 10; i++) {
               const getUser: User | null = await TestUtil.getUserTest();
               await TestUtil.createTestTasks(getUser?.id!)
          }
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should to be able to sort Task", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const sortTask: Response = await supertest(app)
               .get("/api/v1/tasks")
               .set("Cookie", `${token}`);

          console.info(sortTask.body);

          expect(sortTask.statusCode).toBe(200);
          expect(sortTask.body.success).toBeTruthy();
          expect(sortTask.body.message).toBeDefined();
          expect(sortTask.body.data).toHaveLength(10);
          expect(sortTask.body.errors.error).toBeUndefined();
     });

     it("should to be able to sort Task by order desc", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const sortTask: Response = await supertest(app)
               .get("/api/v1/tasks")
               .query({ order: "desc"})
               .set("Cookie", `${token}`);

          console.info(sortTask.body);

          expect(sortTask.statusCode).toBe(200);
          expect(sortTask.body.success).toBeTruthy();
          expect(sortTask.body.message).toBeDefined();
          expect(sortTask.body.data).toHaveLength(10);
          expect(sortTask.body.errors.error).toBeUndefined();
     });

     it("should reject if token is invalid, sorted task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const sortTask: Response = await supertest(app)
               .get("/api/v1/tasks")
               .query({ order: "desc"})
               .set("Cookie", `SALAH`);

          console.info(sortTask.body);

          expect(sortTask.statusCode).toBe(401);
          expect(sortTask.body.success).toBeFalsy();
          expect(sortTask.body.message).toBeDefined();
          expect(sortTask.body.errors).toBeDefined();
          expect(sortTask.body.data.data).toBeUndefined();
     });

});

describe("Test assign task operation -> Get /api/v1/tasks/:taskId(\\d+)", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();

     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should to be able to assign a TODO task", async (): Promise<void> => {
          const getUser: User | null = await TestUtil.getUserTest();
          await TestUtil.createTestTasks(getUser?.id!, "TODO");

          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
     
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const assignTask: Response = await supertest(app)
               .get(`/api/v1/tasks/assign`)
               .set("Cookie", `${token}`)

          console.info(assignTask.body);

          expect(assignTask.statusCode).toBe(200);
          expect(assignTask.body.success).toBeTruthy();
          expect(assignTask.body.message).toBeDefined();
          expect(assignTask.body.data).toBeDefined();
     });

     it("should to be able to assign a PROGRESS task", async (): Promise<void> => {
          const getUser: User | null = await TestUtil.getUserTest();
          await TestUtil.createTestTasks(getUser?.id!, "PROGRESS");

          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
     
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const assignTask: Response = await supertest(app)
               .get(`/api/v1/tasks/assign`)
               .set("Cookie", `${token}`)

          console.info(assignTask.body);

          expect(assignTask.statusCode).toBe(200);
          expect(assignTask.body.success).toBeTruthy();
          expect(assignTask.body.message).toBeDefined();
          expect(assignTask.body.data).toBeDefined();
     });

     it("should reject if user only has COMPLETED tasks", async (): Promise<void> => {
          const getUser: User | null = await TestUtil.getUserTest();
          await TestUtil.createTestTasks(getUser?.id!, "COMPLETED");

          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
     
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const assignTask: Response = await supertest(app)
               .get(`/api/v1/tasks/assign`)
               .set("Cookie", `${token}`)

          console.info(assignTask.body);

          expect(assignTask.statusCode).toBe(404);
          expect(assignTask.body.success).toBeFalsy();
          expect(assignTask.body.message).toBeDefined();
          expect(assignTask.body.errors).toBeDefined();
          expect(assignTask.body.data.data).toBeUndefined();
     });

     it("should reject if token is invalid, assign task operation", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
     
          const token: string = login.headers["set-cookie"][0];

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const assignTask: Response = await supertest(app)
               .get(`/api/v1/tasks/assign`)
               .set("Cookie", `SALAH`)

          console.info(assignTask.body);

          expect(assignTask.statusCode).toBe(401);
          expect(assignTask.body.success).toBeFalsy();
          expect(assignTask.body.message).toBeDefined();
          expect(assignTask.body.errors).toBeDefined();
          expect(assignTask.body.data.data).toBeUndefined();
     });

});

describe("Test due date rules -> sort and assign", (): void => {

     const HOUR: number = 60 * 60 * 1000;
     let token: string;

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
          const user: User | null = await TestUtil.getUserTest();

          await TestUtil.createTestTasks(user!.id, "TODO", new Date(Date.now() + HOUR));
          await TestUtil.createTestTasks(user!.id, "PROGRESS", new Date(Date.now() - 2 * HOUR));
          await TestUtil.createTestTasks(user!.id, "TODO", new Date(Date.now() - 3 * HOUR));
          await TestUtil.createTestTasks(user!.id, "COMPLETED", new Date(Date.now() - 4 * HOUR));

          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({ email: "example@example.com", password: "Password123" });
          token = login.headers["set-cookie"][0];
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          await TestUtil.deleteTestUser();
     });

     it("should sort every task by due date, including future ones", async (): Promise<void> => {
          const asc: Response = await supertest(app).get("/api/v1/tasks").query({ order: "asc" }).set("Cookie", token);
          const desc: Response = await supertest(app).get("/api/v1/tasks").query({ order: "desc" }).set("Cookie", token);

          const ascDueDates: number[] = asc.body.data.map((task: TaskResponse) => task.dueDate);
          const descDueDates: number[] = desc.body.data.map((task: TaskResponse) => task.dueDate);

          expect(asc.statusCode).toBe(200);
          expect(ascDueDates).toHaveLength(4);
          expect(ascDueDates).toEqual([...ascDueDates].sort((a, b) => a - b));
          expect(descDueDates).toEqual([...ascDueDates].reverse());
     });

     it("should assign the most overdue task that is not completed", async (): Promise<void> => {
          const assign: Response = await supertest(app).get("/api/v1/tasks/assign").set("Cookie", token);

          expect(assign.statusCode).toBe(200);
          expect(assign.body.data.status).toBe("TODO");
          expect(assign.body.data.dueDate).toBeLessThan(Date.now() - 2 * HOUR);
     });

     it("should not assign a task that is not due yet", async (): Promise<void> => {
          await TestUtil.deleteTestTask();
          const user: User | null = await TestUtil.getUserTest();
          await TestUtil.createTestTasks(user!.id, "TODO", new Date(Date.now() + HOUR));

          const assign: Response = await supertest(app).get("/api/v1/tasks/assign").set("Cookie", token);

          expect(assign.statusCode).toBe(404);
     });

     it("should accept dueDate as an ISO date and return it as epoch milliseconds", async (): Promise<void> => {
          const dueDate: Date = new Date("2030-01-01T00:00:00.000Z");

          const create: Response = await supertest(app)
               .post("/api/v1/tasks")
               .set("Cookie", token)
               .send({ title: "Task 1", dueDate: dueDate.toISOString(), status: "TODO" });

          expect(create.statusCode).toBe(200);
          expect(create.body.data.dueDate).toBe(dueDate.getTime());
     });

});
