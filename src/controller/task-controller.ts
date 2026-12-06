import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth-middleware";
import { TaskService } from "../service/task-service";
import { json } from "../util/http-response";
import { validate } from "../util/validation";
import { 
     TaskCreateRequest, 
     TaskFilterRequest, 
     TaskSortRequest, 
     TaskResponse, 
     TaskUpdateRequest, 
     TaskRules 
} from "../model/task";

export class TaskController {

     public static async createTask(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskCreateRequest = validate(TaskRules.create, req.body);

               const task: TaskResponse = await TaskService.createTask(req.user!.id, request);

               json(res, 200, "Create task successfully", task, {});
          } catch (error) {
               next(error);
          }
     }

     public static async getAllTasks(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
          if (req.query.sortBy || req.query.order) {
               return TaskController.sortTasks(req, res, next);
          }

          try {
               const tasks: TaskResponse[] = await TaskService.getAllTasks(req.user!.id);

               json(res, 200, "Tasks retrieved successfully", tasks, {});
          } catch (error) {
               next(error);
          }
     }

     public static async getTaskById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const task: TaskResponse = await TaskService.getTaskById(req.user!.id, Number(req.params.taskId));

               json(res, 200, "Task retrieved successfully", task, {});
          } catch (error) {
               next(error);
          }
     }

     public static async updateTask(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskUpdateRequest = validate(TaskRules.update, req.body);

               const task: TaskResponse = await TaskService.updateTask(req.user!.id, Number(req.params.taskId), request);

               json(res, 200, "Task updated successfully", task, {});
          } catch (error) {
               next(error);
          }
     }

     public static async deleteTask(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               await TaskService.deleteTask(req.user!.id, Number(req.params.taskId));

               json(res, 200, "Deleted task successfully", "OK", {});
          } catch (error) {
               next(error);
          }
     }

     public static async filterTasks(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskFilterRequest = { status: String(req.query.status ?? "") };

               const tasks: TaskResponse[] = await TaskService.filterTasks(req.user!.id, request);

               json(res, 200, "Tasks retrieved successfully", tasks, {});
          } catch (error) {
               next(error);
          }
     }

     public static async sortTasks(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const request: TaskSortRequest = validate(TaskRules.sort, req.query);

               const tasks: TaskResponse[] = await TaskService.sortTasks(req.user!.id, request);

               json(res, 200, "Tasks retrieved successfully", tasks, {});
          } catch (error) {
               next(error);
          }
     }

     public static async assignTask(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
          try {
               const task: TaskResponse = await TaskService.assignTask(req.user!.id);

               json(res, 200, "Task retrieved successfully", task, {});
          } catch (error) {
               next(error);
          }
     }

}