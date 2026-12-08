import supertest, { Response } from "supertest";
import { TEST_USER, TestUtil } from "./test-util";
import { app } from "../../src/server";

const INVALID_COOKIE: string = "login=invalid-token";

afterEach(async (): Promise<void> => {
     await TestUtil.deleteTestUser();
});

describe("POST /api/v1/users/register", (): void => {

     it("should register a new user", async (): Promise<void> => {
          const response: Response = await supertest(app).post("/api/v1/users/register").send(TEST_USER);

          expect(response.statusCode).toBe(201);
          expect(response.body).toEqual({
               success: true,
               message: "User registered",
               data: { id: expect.any(Number), username: "example", email: "example@example.com" }
          });
     });

     it("should reject invalid data", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .post("/api/v1/users/register")
               .send({ username: "", email: "", password: "" });

          expect(response.statusCode).toBe(400);
          expect(response.body.success).toBe(false);
          expect(response.body.message).toBe("Username, email, or password is invalid");
          expect(response.body).not.toHaveProperty("errors");
     });

     it("should reject a username that is already used", async (): Promise<void> => {
          await TestUtil.createTestUser();

          const response: Response = await supertest(app)
               .post("/api/v1/users/register")
               .send({ ...TEST_USER, email: "another@example.com" });

          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe("Username or email is already taken");
     });

     it("should reject an email that is already used", async (): Promise<void> => {
          await TestUtil.createTestUser();

          const response: Response = await supertest(app)
               .post("/api/v1/users/register")
               .send({ ...TEST_USER, username: "newusername" });

          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe("Username or email is already taken");
     });

     it("should answer 400, not 500, to the losers of simultaneous registrations", async (): Promise<void> => {
          const responses: Response[] = await Promise.all([
               supertest(app).post("/api/v1/users/register").send(TEST_USER),
               supertest(app).post("/api/v1/users/register").send(TEST_USER),
               supertest(app).post("/api/v1/users/register").send(TEST_USER)
          ]);

          expect(responses.map((response) => response.statusCode).sort()).toEqual([201, 400, 400]);
     });

});

describe("POST /api/v1/users/login", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     it("should log in and set an httpOnly login cookie that expires", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({ email: TEST_USER.email, password: TEST_USER.password });

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toEqual({ id: expect.any(Number), username: "example", email: "example@example.com" });
          expect(response.headers["set-cookie"][0]).toMatch(/^login=.+; Path=\/; Expires=.+; HttpOnly; Secure; SameSite=Strict$/);
     });

     it("should reject invalid data", async (): Promise<void> => {
          const response: Response = await supertest(app).post("/api/v1/users/login").send({ email: "", password: "" });

          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe("Email or password is invalid");
     });

     it("should reject a wrong password without telling which field is wrong", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({ email: TEST_USER.email, password: "WrongPassword1" });

          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe("Email or password is wrong");
          expect(response.headers["set-cookie"]).toBeUndefined();
     });

     it("should reject an unknown email the same way", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .post("/api/v1/users/login")
               .send({ email: "nobody@example.com", password: TEST_USER.password });

          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe("Email or password is wrong");
     });

});

describe("POST /api/v1/users/logout", (): void => {

     it("should clear the login cookie", async (): Promise<void> => {
          await TestUtil.createTestUser();

          const response: Response = await supertest(app).post("/api/v1/users/logout").set("Cookie", await TestUtil.login());

          expect(response.statusCode).toBe(200);
          expect(response.headers["set-cookie"][0]).toMatch(/^login=;.*Expires=Thu, 01 Jan 1970/);
     });

});

describe("GET /api/v1/users/me", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     it("should return the current user's profile", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/users/me").set("Cookie", await TestUtil.login());

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toEqual({ id: expect.any(Number), username: "example", email: "example@example.com" });
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/users/me").set("Cookie", INVALID_COOKIE);

          expect(response.statusCode).toBe(401);
          expect(response.body.message).toBe("Missing or invalid login token");
     });

     it("should reject a request without a token", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/users/me");

          expect(response.statusCode).toBe(401);
     });

});

describe("PUT /api/v1/users/me", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     it("should update the username and email", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", await TestUtil.login())
               .send({ username: "newusername", email: "newemail@example.com" });

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toEqual({ id: expect.any(Number), username: "newusername", email: "newemail@example.com" });
     });

     it("should allow keeping the same email", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", await TestUtil.login())
               .send({ email: TEST_USER.email });

          expect(response.statusCode).toBe(200);
     });

     it("should reject an email used by another user", async (): Promise<void> => {
          await supertest(app).post("/api/v1/users/register").send({ username: "newusername", email: "new@example.com", password: "Password123" });

          const response: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", await TestUtil.login("new@example.com"))
               .send({ email: TEST_USER.email });

          expect(response.statusCode).toBe(400);
          expect(response.body.message).toBe("Username or email is already taken");
     });

     it("should reject invalid data", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", await TestUtil.login())
               .send({ username: "", email: "" });

          expect(response.statusCode).toBe(400);
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put("/api/v1/users/me")
               .set("Cookie", INVALID_COOKIE)
               .send({ username: "newusername" });

          expect(response.statusCode).toBe(401);
     });

});

describe("PUT /api/v1/users/change-password", (): void => {

     beforeEach(async (): Promise<void> => {
          await TestUtil.createTestUser();
     });

     it("should change the password so only the new one works", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put("/api/v1/users/change-password")
               .set("Cookie", await TestUtil.login())
               .send({ currentPassword: TEST_USER.password, newPassword: "NewPassword456" });

          const loginWithOld: Response = await supertest(app).post("/api/v1/users/login").send({ email: TEST_USER.email, password: TEST_USER.password });
          const loginWithNew: Response = await supertest(app).post("/api/v1/users/login").send({ email: TEST_USER.email, password: "NewPassword456" });

          expect(response.statusCode).toBe(200);
          expect(response.body.data).toEqual({ id: expect.any(Number), username: "example", email: "example@example.com" });
          expect(loginWithOld.statusCode).toBe(400);
          expect(loginWithNew.statusCode).toBe(200);
     });

     it("should reject a wrong current password", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put("/api/v1/users/change-password")
               .set("Cookie", await TestUtil.login())
               .send({ currentPassword: "WrongPassword1", newPassword: "NewPassword456" });

          expect(response.statusCode).toBe(401);
          expect(response.body.message).toBe("Current password is incorrect");
     });

     it("should reject a new password that breaks the password policy", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put("/api/v1/users/change-password")
               .set("Cookie", await TestUtil.login())
               .send({ currentPassword: TEST_USER.password, newPassword: "short" });

          expect(response.statusCode).toBe(400);
     });

     it("should reject an invalid token", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .put("/api/v1/users/change-password")
               .set("Cookie", INVALID_COOKIE)
               .send({ currentPassword: TEST_USER.password, newPassword: "NewPassword456" });

          expect(response.statusCode).toBe(401);
     });

});

describe("Request errors", (): void => {

     it("should answer 400 JSON to a malformed JSON body", async (): Promise<void> => {
          const response: Response = await supertest(app)
               .post("/api/v1/users/register")
               .set("Content-Type", "application/json")
               .send('{"username": "example",');

          expect(response.statusCode).toBe(400);
          expect(response.body.message).toMatch(/^Invalid JSON body: /);
     });

     it("should answer 404 JSON to an unknown route", async (): Promise<void> => {
          const response: Response = await supertest(app).get("/api/v1/unknown");

          expect(response.statusCode).toBe(404);
          expect(response.body.message).toBe("Route GET /api/v1/unknown not found");
     });

});
