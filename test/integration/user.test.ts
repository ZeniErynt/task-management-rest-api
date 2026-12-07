import supertest, { Response } from "supertest";
import { TestUtil } from "./test-util";
import { app } from '../../src/server';

describe("Test registration operations -> POST /api/v1/users/register", (): void => {

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestUser();
     });

     it("should to be abel a new user register", async (): Promise<void> => {
          const register: Response = await supertest(app)
               .post("/api/v1/users/register")
               .send({
                    username: "example",
                    email: "example@example.com",
                    password: "Password123"
               });

          console.info(register.body);

          expect(register.statusCode).toBe(200);
          expect(register.body.success).toBeTruthy();
          expect(register.body.message).toBe("Register successfully");
          expect(register.body.data.id).toBeDefined();
          expect(register.body.data.username).toBe("example");
          expect(register.body.data.email).toBe("example@example.com");
     });

     it("should reject if data is invalid, register test", async (): Promise<void> => {
          const register: Response = await supertest(app)
               .post("/api/v1/users/register")
               .send({
                    username: "",
                    email: "",
                    password: ""
               });

          console.info(register.body);

          expect(register.statusCode).toBe(400);
          expect(register.body.success).toBeFalsy();
          expect(register.body.message).toBeDefined();
          expect(register.body.errors).toBeDefined();
          expect(register.body.data).toEqual({});
     });

     it("should reject if username is already exitst", async (): Promise<void> => {
          let register: Response = await supertest(app)
               .post("/api/v1/users/register")
               .send({
                    username: "example",
                    email: "example@example.com",
                    password: "Password123"
               });

          console.info(register.body);

          expect(register.statusCode).toBe(200);
          expect(register.body.success).toBeTruthy();
          expect(register.body.message).toBe("Register successfully");
          expect(register.body.data.id).toBeDefined();
          expect(register.body.data.username).toBe("example");
          expect(register.body.data.email).toBe("example@example.com");

          register = await supertest(app)
               .post("/api/v1/users/register")
               .send({
                    username: "example",
                    email: "example@example.com",
                    password: "Password123"
               });
          
          console.info(register.body);
          
          expect(register.statusCode).toBe(400);
          expect(register.body.success).toBeFalsy();
          expect(register.body.message).toBeDefined();
          expect(register.body.errors).toBeDefined();
          expect(register.body.data).toEqual({});
     });

});

describe("Test login operations -> POST /api/v1/users/login", () => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestUser();
     });

     it("should to be able user login", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Password123"
               });
          
          console.info(login.body);
          console.info(login.headers["set-cookie"][0]);

          expect(login.statusCode).toBe(200);
          expect(login.headers["set-cookie"][0]).toBeDefined();
          expect(login.body.success).toBeTruthy();
          expect(login.body.message).toBeDefined();
          expect(login.body.data.id).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");
          expect(login.body.data.errors).toBeUndefined();
     });

     it("should reject if data is invalid, login test", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "",
                    password: ""
               });

          console.info(login.body);

          expect(login.statusCode).toBe(400);
          expect(login.body.success).toBeFalsy();
          expect(login.body.message).toBeDefined();
          expect(login.body.errors).toBeDefined();
          expect(login.body.data.data).toBeUndefined();
     });

     it("should reject if password is wrong, login test", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({
                    email: "example@example.com",
                    password: "Salah123"
               });

          console.info(login.body);

          expect(login.statusCode).toBe(400);
          expect(login.body.success).toBeFalsy();
          expect(login.body.message).toBeDefined();
          expect(login.body.errors).toBeDefined();
          expect(login.body.data.data).toBeUndefined();
     });

});

describe("Test get operation -> GET /api/v1/users/me/", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestUser();
     });

     it("should can to get user", async (): Promise<void> => {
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
          expect(login.body.data.id).toBeDefined();
          expect(login.body.data.username).toBe("example");
          expect(login.body.data.email).toBe("example@example.com");

          const get: Response = await supertest(app)
               .get("/api/v1/users/me")
               .set("Cookie", `${token}`)

          console.info(get.body);

          expect(get.statusCode).toBe(200);
          expect(get.body.success).toBeTruthy();
          expect(get.body.message).toBeDefined();
          expect(get.body.data.id).toBeDefined();
          expect(get.body.data.username).toBe("example");
          expect(get.body.data.email).toBe("example@example.com");
          expect(get.body.errors).toBeDefined();
     });

     it("should reject if token is invalid, get test", async (): Promise<void> => {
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
               .get("/api/v1/users/me")
               .set("Cookie", `salah`)

          console.info(get.body);

          expect(get.statusCode).toBe(401);
          expect(get.body.success).toBeFalsy();
          expect(get.body.message).toBeDefined();
          expect(get.body.errors).toBeDefined();
     });

});

describe("Test update operastions -> PUT /api/v1/users/me", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestUser();
     });

     it("should to be abel update user data", async (): Promise<void> => {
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

          const update: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", `${token}`)
               .send({
                    username: "newusername",
                    email: "newemail@example.com"
               });

          console.info(update.body);

          expect(update.statusCode).toBe(200);
          expect(update.body.success).toBeTruthy();
          expect(update.body.message).toBeDefined();
          expect(update.body.data).toBeDefined();
     });

     it("should reject if data is invalid, update test", async (): Promise<void> => {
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

          const update: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", `${token}`)
               .send({
                    username: "",
                    email: ""
               });

          console.info(update.body);

          expect(update.statusCode).toBe(400);
          expect(update.body.success).toBeFalsy();
          expect(update.body.message).toBeDefined();
          expect(update.body.errors).toBeDefined();
          expect(update.body.data.data).toBeUndefined();
     });

     it("should reject if token is wrong, update test", async (): Promise<void> => {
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

          const update: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", `salah`)
               .send({
                    username: "newusername",
                    email: "newemail@example@gmail.com"
               });

          console.info(update.body);

          expect(update.statusCode).toBe(401);
          expect(update.body.success).toBeFalsy();
          expect(update.body.message).toBeDefined();
          expect(update.body.errors).toBeDefined();
          expect(update.body.data.data).toBeUndefined();
     });

});

describe("Test change password operation -> PUT /api/v1/users/change-password", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestUser();
     });

     it("should can change password user", async (): Promise<void> => {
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

          const changePassword: Response = await supertest(app)
               .put("/api/v1/users/change-password")
               .set("Cookie", `${token}`)
               .send({
                    currentPassword: "Password123",
                    newPassword: "Newpassword456"
               });

          console.info(changePassword.body);

          expect(changePassword.statusCode).toBe(200);
          expect(changePassword.body.success).toBeTruthy();
          expect(changePassword.body.message).toBeDefined();
          expect(changePassword.body.data.id).toBeDefined();
          expect(changePassword.body.data.username).toBe("example");
          expect(changePassword.body.data.email).toBe("example@example.com");
     });

     it("should reject current passwrod is wrong", async (): Promise<void> => {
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

          const changePassword: Response = await supertest(app)
               .put("/api/v1/users/change-password")
               .set("Cookie", `${token}`)
               .send({
                    currentPassword: "Salah123",
                    newPassword: "Newpassword456"
               });

          console.info(changePassword.body);

          expect(changePassword.statusCode).toBe(401);
          expect(changePassword.body.success).toBeFalsy();
          expect(changePassword.body.message).toBeDefined();
          expect(changePassword.body.errors).toBeDefined();
          expect(changePassword.body.data.data).toBeUndefined();
     });

     it("should reject if data is invalid, change password test", async (): Promise<void> => {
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

          const changePassword: Response = await supertest(app)
               .put("/api/v1/users/change-password")
               .set("Cookie", `${token}`)
               .send({
                    currentPassword: "",
                    newPassword: ""
               });

          console.info(changePassword.body);

          expect(changePassword.statusCode).toBe(400);
          expect(changePassword.body.success).toBeFalsy();
          expect(changePassword.body.message).toBeDefined();
          expect(changePassword.body.errors).toBeDefined();
          expect(changePassword.body.data.data).toBeUndefined();
     });

     it("should reject if token is invalid, change password test", async (): Promise<void> => {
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

          const changePassword: Response = await supertest(app)
               .put("/api/v1/users/change-password")
               .set("Cookie", `Salah`)
               .send({
                    currentPassword: "Password123",
                    newPassword: "Newpassword456"
               });

          console.info(changePassword.body);

          expect(changePassword.statusCode).toBe(401);
          expect(changePassword.body.success).toBeFalsy();
          expect(changePassword.body.message).toBeDefined();
          expect(changePassword.body.errors).toBeDefined();
          expect(changePassword.body.data.data).toBeUndefined();
     });

});

describe("Test unique email", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     afterEach(async (): Promise<void> => {
          await TestUtil.deleteTestUser();
     });

     it("should reject registering with an email that is already used", async (): Promise<void> => {
          const register: Response = await supertest(app)
               .post("/api/v1/users/register")
               .send({ username: "newusername", email: "example@example.com", password: "Password123" });

          expect(register.statusCode).toBe(400);
          expect(register.body.errors).toBe("Username or email already exists");
     });

     it("should reject updating the email to one used by another user", async (): Promise<void> => {
          await supertest(app)
               .post("/api/v1/users/register")
               .send({ username: "newusername", email: "new@example.com", password: "Password123" });

          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({ email: "new@example.com", password: "Password123" });

          const update: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", login.headers["set-cookie"][0])
               .send({ email: "example@example.com" });

          expect(update.statusCode).toBe(400);
          expect(update.body.errors).toBe("Username or email already exists");
     });

     it("should allow keeping the same email when updating the profile", async (): Promise<void> => {
          const login: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({ email: "example@example.com", password: "Password123" });

          const update: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", login.headers["set-cookie"][0])
               .send({ email: "example@example.com" });

          expect(update.statusCode).toBe(200);
     });

});

describe("Test request errors", (): void => {

     it("should respond 400 JSON for a malformed JSON body", async (): Promise<void> => {
          const register: Response = await supertest(app)
               .post("/api/v1/users/register")
               .set("Content-Type", "application/json")
               .send('{"username": "example",');

          expect(register.statusCode).toBe(400);
          expect(register.body.success).toBeFalsy();
          expect(register.body.message).toBe("Invalid JSON body");
     });

     it("should respond 404 JSON for an unknown route", async (): Promise<void> => {
          const unknown: Response = await supertest(app).get("/api/v1/unknown");

          expect(unknown.statusCode).toBe(404);
          expect(unknown.body.success).toBeFalsy();
          expect(unknown.body.errors).toBe("Cannot GET /api/v1/unknown");
     });

});
