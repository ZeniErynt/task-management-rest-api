import { NextFunction, Response } from "express";
import { AuthRequest } from "../middleware/auth-middleware";
import { TaskService } from "../service/task-service";
import { success } from "./response";
import {
     TaskCreateRequest,
     TaskFilterRequest,
     TaskListRequest,
     TaskResponse,
     TaskUpdateRequest
} from "../model/task";

export class TaskController {

     public constructor(private readonly taskService: TaskService) {}

     public async createTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskCreateRequest = req.body;

               const task: TaskResponse = await this.taskService.createTask(req.userId!, request);

               success(res, 201, "Task created", task);
          } catch (err) {
               next(err);
          }
     }

     public async getAllTasks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskListRequest = req.query as TaskListRequest;

               const tasks: TaskResponse[] = await this.taskService.getAllTasks(req.userId!, request);

               success(res, 200, "Tasks retrieved", tasks);
          } catch (err) {
               next(err);
          }
     }

     public async getTaskById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const task: TaskResponse = await this.taskService.getTaskById(req.userId!, Number(req.params.taskId));

               success(res, 200, "Task retrieved", task);
          } catch (err) {
               next(err);
          }
     }

     public async updateTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskUpdateRequest = req.body;

               const task: TaskResponse = await this.taskService.updateTask(req.userId!, Number(req.params.taskId), request);

               success(res, 200, "Task updated", task);
          } catch (err) {
               next(err);
          }
     }

     public async deleteTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const task: TaskResponse = await this.taskService.deleteTask(req.userId!, Number(req.params.taskId));

               success(res, 200, "Task deleted", task);
          } catch (err) {
               next(err);
          }
     }

     public async filterTasks(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskFilterRequest = req.query as TaskFilterRequest;

               const tasks: TaskResponse[] = await this.taskService.filterTasks(req.userId!, request);

               success(res, 200, "Tasks retrieved", tasks);
          } catch (err) {
               next(err);
          }
     }

     public async assignTask(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const task: TaskResponse = await this.taskService.assignTask(req.userId!);

               success(res, 200, "Task retrieved", task);
          } catch (err) {
               next(err);
          }
     }

}
