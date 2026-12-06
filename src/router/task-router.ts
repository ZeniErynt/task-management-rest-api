import { Router } from "express";
import { TaskController } from "../controller/task-controller";
import { authenticationMiddleware } from "../middleware/auth-middleware";

export const taskRouter: Router = Router();

// Private
taskRouter.use(authenticationMiddleware);

taskRouter.post("/", TaskController.createTask);
taskRouter.get("/", TaskController.getAllTasks);
taskRouter.get("/filter", TaskController.filterTasks);
taskRouter.get("/assign", TaskController.assignTask);
taskRouter.get("/:taskId(\\d+)", TaskController.getTaskById);
taskRouter.put("/:taskId(\\d+)", TaskController.updateTask);
taskRouter.delete("/:taskId(\\d+)", TaskController.deleteTask);
