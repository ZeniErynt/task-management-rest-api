import express, { Application, Request, Response, Router } from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { PrismaClient } from "@prisma/client";
import { UserRepository } from "./repository/user-repository";
import { TaskRepository } from "./repository/task-repository";
import { UserService } from "./service/user-service";
import { TaskService } from "./service/task-service";
import { UserController } from "./controller/user-controller";
import { TaskController } from "./controller/task-controller";
import { authMiddleware } from "./middleware/auth-middleware";
import { errorMiddleware } from "./middleware/error-middleware";
import { fail } from "./controller/response";

dotenv.config();

export const prismaClient: PrismaClient = new PrismaClient({
     errorFormat: "pretty",
     log: ["warn", "error"]
});

const userRepository: UserRepository = new UserRepository(prismaClient);
const userService: UserService = new UserService(userRepository);
const userController: UserController = new UserController(userService);

const userRouter: Router = Router();
userRouter.post("/register", userController.register.bind(userController));
userRouter.post("/login", userController.login.bind(userController));
userRouter.post("/logout", userController.logout.bind(userController));
userRouter.get("/me", authMiddleware, userController.getProfile.bind(userController));
userRouter.put("/me", authMiddleware, userController.updateProfile.bind(userController));
userRouter.put("/change-password", authMiddleware, userController.changePassword.bind(userController));

const taskRepository: TaskRepository = new TaskRepository(prismaClient);
const taskService: TaskService = new TaskService(taskRepository);
const taskController: TaskController = new TaskController(taskService);

const taskRouter: Router = Router();
taskRouter.use(authMiddleware);
taskRouter.post("/", taskController.createTask.bind(taskController));
taskRouter.get("/", taskController.getAllTasks.bind(taskController));
taskRouter.get("/filter", taskController.filterTasks.bind(taskController));
taskRouter.get("/assign", taskController.assignTask.bind(taskController));
taskRouter.get("/:taskId(\\d+)", taskController.getTaskById.bind(taskController));
taskRouter.put("/:taskId(\\d+)", taskController.updateTask.bind(taskController));
taskRouter.delete("/:taskId(\\d+)", taskController.deleteTask.bind(taskController));

export const app: Application = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/v1/users", userRouter);
app.use("/api/v1/tasks", taskRouter);

// Any route not matched above
app.use((req: Request, res: Response): void => {
     fail(res, 404, `Route ${req.method} ${req.path} not found`);
});

app.use(errorMiddleware);

// Only listen when run directly (node dist/server.js), not when imported by tests
if (require.main === module) {
     const host: string = process.env.HOST ?? "0.0.0.0";
     const port: number = Number(process.env.PORT ?? 3000);

     app.listen(port, host, (): void => {
          console.info(`Server running on http://${host}:${port}`);
     });
}
