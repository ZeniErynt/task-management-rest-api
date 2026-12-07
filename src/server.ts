import express, { Application, Request, Response, Router } from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { PrismaClient } from '@prisma/client';
import { UserRepository } from './repository/user-repository';
import { TaskRepository } from './repository/task-repository';
import { UserService } from './service/user-service';
import { TaskService } from './service/task-service';
import { UserController } from './controller/user-controller';
import { TaskController } from './controller/task-controller';
import { authMiddleware } from './middleware/auth-middleware';
import { errorMiddleware } from './middleware/error-middleware';
import { json } from './controller/response';

dotenv.config();

export const prismaClient: PrismaClient = new PrismaClient({
     errorFormat: "pretty", log: [ "info", "query", "error", "warn" ]
});

export const app: Application = express();
app.use(express.json());
app.use(cookieParser());

const userRepository: UserRepository = new UserRepository(prismaClient);
const userService: UserService = new UserService(userRepository);
const userController: UserController = new UserController(userService);

const userRouter: Router = Router();
app.use("/api/v1/users", userRouter);
userRouter.post("/register", userController.register.bind(userController));
userRouter.post("/login", userController.login.bind(userController));
userRouter.get("/me", authMiddleware, userController.getProfile.bind(userController));
userRouter.put("/me", authMiddleware, userController.updateProfile.bind(userController));
userRouter.put("/change-password", authMiddleware, userController.changePassword.bind(userController));

const taskRepository: TaskRepository = new TaskRepository(prismaClient);
const taskService: TaskService = new TaskService(taskRepository);
const taskController: TaskController = new TaskController(taskService);

const taskRouter: Router = Router();
app.use("/api/v1/tasks", taskRouter);
taskRouter.use(authMiddleware);
taskRouter.post("/", taskController.createTask.bind(taskController));
taskRouter.get("/", taskController.getAllTasks.bind(taskController));
taskRouter.get("/filter", taskController.filterTasks.bind(taskController));
taskRouter.get("/assign", taskController.assignTask.bind(taskController));
taskRouter.get("/:taskId(\\d+)", taskController.getTaskById.bind(taskController));
taskRouter.put("/:taskId(\\d+)", taskController.updateTask.bind(taskController));
taskRouter.delete("/:taskId(\\d+)", taskController.deleteTask.bind(taskController));

// Any route not matched above
app.use((req: Request, res: Response): void => {
     json(res, 404, "Route not found", {}, `Cannot ${req.method} ${req.path}`);
});

app.use(errorMiddleware);

// Only listen when run directly (node dist/server.js), not when imported by tests
/* istanbul ignore next */
if (require.main === module) {
     app.listen(3000, (): void => {
          console.info("Server running on port 3000");
     });
}
