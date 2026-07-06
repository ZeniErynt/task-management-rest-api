import { NextFunction, Response } from "express";
import { RequestUserValidator } from "../types/request-middleware";
import { CreateRequest, DeleteRequest, FilterRequest, SortingRequest, TaskOperationOutcome, UpdateRequest } from "../model/task-management";
import { ZodError } from "zod";
import { TaskService } from "../service/task-service";
import { ResponseError } from "../error/response-error";
import { Prisma } from "@prisma/client";
import { HttpResponseDispatcher } from "../util/sendJsonResponsUtil";

export class TaskController {

     public static async submitCreateTask(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const createTaskRequest: CreateRequest = {
                    ...request.body,
                    user_id: request.user?.id
               }

               const submitCreateTaskConfirmation: TaskOperationOutcome | ZodError = 
                    await TaskService.createTask(createTaskRequest);
          
               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Create task successfully", submitCreateTaskConfirmation, {});
          } catch (error) {
               next(error);
          }
     }

     public static async submitGetAllTasks(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const submitGetAllTasksConfirmation: TaskOperationOutcome[] = 
                    await TaskService.getAllTasks(request.user?.id!);
          
               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Tasks retrieved successfully", submitGetAllTasksConfirmation, {})
          } catch (error) {
               next(error)
          }
     }

     public static async submitGetTaskByID(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const submitGetTaskByIDConfirmation: TaskOperationOutcome | ResponseError = 
                    await TaskService.getTaskByID(Number(request.params.taskId));
          
               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Tasks retrieved successfully", submitGetTaskByIDConfirmation, {});
          } catch (error) {
               next(error);
          }
     }

     public static async submitUpdateTask(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const createPayload: UpdateRequest = {
                    id: Number(request.params.taskId),
                    ...request.body,
                    user_id: request.user?.id
               };

               const submitUpdateTaskConfirmation: TaskOperationOutcome | ResponseError | ZodError = 
                    await TaskService.updateTask(createPayload);
          
               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Task updated successfully", submitUpdateTaskConfirmation, {});
          } catch (error) {
               next(error)
          }
     }

     public static async submitDeleteTask(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const deleteTaskRequest: DeleteRequest = {
                    userId: request.user?.id!,
                    taskId: Number(request.params.taskId)
               };

               const submitDeleteTaskConfirmation: TaskOperationOutcome | ResponseError = 
                    await TaskService.deleteTask(deleteTaskRequest);

               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Deleted task successsfully", "OK", {});
          } catch (error) {
               next(error);
          }
     }

     public static async submitFilterTasks(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const filterTaskRequest: FilterRequest = {
                    userId: request.user?.id!,
                    status: String(request.query.status)
               }
          
               const submitFilterTaskConfirmation: TaskOperationOutcome[] | ResponseError = 
                    await TaskService.filterTasks(filterTaskRequest);

               HttpResponseDispatcher.dispatchJsonResponse(response, 200, "Tasks retrieved successfully", submitFilterTaskConfirmation, {});
          } catch (error) {
               next(error);
          }
     }
     
     public static async submitSortingTasks(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const sortingTaskRequest: SortingRequest = {
                    userId: request.user?.id!,
                    sortBy: request.query.sortBy ? String(request.query.sortBy) : "dueDate",
                    order: request.query.order ? Prisma.SortOrder.desc : "asc"
               }

               const submitSortingTaskConfirmation: TaskOperationOutcome[] | ResponseError = 
                    await TaskService.sortingTasks(sortingTaskRequest);

          
               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Tasks retrieved successfully", submitSortingTaskConfirmation, {});
          } catch (error) {
               next(error);
          }
     }

     public static async submitAssignTask(request: RequestUserValidator, response: Response, next: NextFunction): Promise<void> {
          try {
               const submitAssignTaskConfirmation: TaskOperationOutcome | ResponseError = 
                    await TaskService.assignTask(Number(request.user?.id));

               HttpResponseDispatcher
                    .dispatchJsonResponse(response, 200, "Task retrieved successfully", submitAssignTaskConfirmation, {});
          } catch (error) {
               next(error);
          }
     }
}