import { NextFunction, Response } from "express";
import { AuthRequest } from "../middleware/auth-middleware";
import { TaskService } from "../service/task-service";
import { json } from "./response";
import { validate } from "./request";
import {
     TaskCreateRequest,
     TaskFilterRequest,
     TaskSortRequest,
     TaskResponse,
     TaskUpdateRequest,
     TaskRules
} from "../model/task";

export class TaskController {

     public constructor(private readonly taskService: TaskService) {}

     public async createTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskCreateRequest = validate(TaskRules.create, req.body);

               const task: TaskResponse = await this.taskService.createTask(req.userId!, request);

               json(res, 200, "Create task successfully", task, {});
          } catch (err) {
               next(err);
          }
     }

     public async getAllTasks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          if (req.query.sortBy || req.query.order) {
               return this.sortTasks(req, res, next);
          }

          try {
               const tasks: TaskResponse[] = await this.taskService.getAllTasks(req.userId!);

               json(res, 200, "Tasks retrieved successfully", tasks, {});
          } catch (err) {
               next(err);
          }
     }

     public async getTaskById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const task: TaskResponse = await this.taskService.getTaskById(req.userId!, Number(req.params.taskId));

               json(res, 200, "Task retrieved successfully", task, {});
          } catch (err) {
               next(err);
          }
     }

     public async updateTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskUpdateRequest = validate(TaskRules.update, req.body);

               const task: TaskResponse = await this.taskService.updateTask(req.userId!, Number(req.params.taskId), request);

               json(res, 200, "Task updated successfully", task, {});
          } catch (err) {
               next(err);
          }
     }

     public async deleteTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               await this.taskService.deleteTask(req.userId!, Number(req.params.taskId));

               json(res, 200, "Deleted task successfully", "OK", {});
          } catch (err) {
               next(err);
          }
     }

     public async filterTasks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskFilterRequest = { status: String(req.query.status ?? "") };

               const tasks: TaskResponse[] = await this.taskService.filterTasks(req.userId!, request);

               json(res, 200, "Tasks retrieved successfully", tasks, {});
          } catch (err) {
               next(err);
          }
     }

     public async sortTasks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskSortRequest = validate(TaskRules.sort, req.query);

               const tasks: TaskResponse[] = await this.taskService.sortTasks(req.userId!, request);

               json(res, 200, "Tasks retrieved successfully", tasks, {});
          } catch (err) {
               next(err);
          }
     }

     public async assignTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const task: TaskResponse = await this.taskService.assignTask(req.userId!);

               json(res, 200, "Task retrieved successfully", task, {});
          } catch (err) {
               next(err);
          }
     }

}
