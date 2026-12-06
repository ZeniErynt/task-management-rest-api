import { Status, Task } from "@prisma/client";
import { prismaClient } from "../model/database";
import { 
     TaskCreateRequest, 
     TaskFilterRequest, 
     TaskSortRequest, 
     TaskResponse, 
     TaskUpdateRequest, 
     toTaskResponse, 
     TaskNotFoundError, 
     TaskInvalidStatusError 
} from "../model/task";

export class TaskService {

     public static async createTask(userId: number, req: TaskCreateRequest): Promise<TaskResponse> {
          const task: Task = await prismaClient.task.create({
               data: { ...req, user_id: userId }
          });

          return toTaskResponse(task);
     }

     public static async getAllTasks(userId: number): Promise<TaskResponse[]> {
          const tasks: Task[] = await prismaClient.task.findMany({
               where: { user_id: userId }
          });

          if (tasks.length < 1) {
               throw new TaskNotFoundError(404, "No task found matching the criteria", "Task not found");
          }

          return tasks.map(toTaskResponse);
     }

     public static async getTaskById(userId: number, taskId: number): Promise<TaskResponse> {
          const task: Task | null = await prismaClient.task.findFirst({
               where: { id: taskId, user_id: userId }
          });

          if (!task) {
               throw new TaskNotFoundError(404, "No task found matching the criteria", "Task not found");
          }

          return toTaskResponse(task);
     }

     public static async updateTask(userId: number, taskId: number, req: TaskUpdateRequest): Promise<TaskResponse> {
          const existingTask: Task | null = await prismaClient.task.findFirst({
               where: { id: taskId, user_id: userId }
          });

          if (!existingTask) {
               throw new TaskNotFoundError(404, "Rejected to update a task", "Task not found");
          }

          const task: Task = await prismaClient.task.update({
               where: { id: existingTask.id, user_id: existingTask.user_id },
               data: req
          });

          return toTaskResponse(task);
     }

     public static async deleteTask(userId: number, taskId: number): Promise<TaskResponse> {
          const existingTask: Task | null = await prismaClient.task.findFirst({
               where: { id: taskId, user_id: userId }
          });

          if (!existingTask) {
               throw new TaskNotFoundError(404, "Rejected to delete a task", "Task not found");
          }

          const task: Task = await prismaClient.task.delete({
               where: { id: existingTask.id, user_id: existingTask.user_id }
          });

          return toTaskResponse(task);
     }

     public static async filterTasks(userId: number, req: TaskFilterRequest): Promise<TaskResponse[]> {
          const status: Status | undefined = Object.values(Status).find(value => value === req.status.toUpperCase());

          if (!status) {
               throw new TaskInvalidStatusError(404, "Invalid status query parameter",
                    "The status parameter must be one of the following values: TODO, PROGRESS, COMPLETED");
          }

          const tasks: Task[] = await prismaClient.task.findMany({
               where: { user_id: userId, status: status }
          });

          if (tasks.length < 1) {
               throw new TaskNotFoundError(404, "No task found matching the criteria", "Tasks not found");
          }

          return tasks.map(toTaskResponse);
     }

     public static async sortTasks(userId: number, req: TaskSortRequest): Promise<TaskResponse[]> {
          const tasks: Task[] = await prismaClient.task.findMany({
               where: {
                    user_id: userId,
                    dueDate: { lte: String(Date.now()) }
               },
               orderBy: { dueDate: req.order }
          });

          if (tasks.length < 1) {
               throw new TaskNotFoundError(404, "No task found matching the criteria", "Tasks not found");
          }

          return tasks.map(toTaskResponse);
     }

     public static async assignTask(userId: number): Promise<TaskResponse> {
          const task: Task | null = await prismaClient.task.findFirst({
               where: {
                    user_id: userId,
                    dueDate: { lte: String(Date.now()) },
                    OR: [
                         { description: { startsWith: " " } },
                         { status: { not: "COMPLETED" } }
                    ]
               }
          });

          if (!task) {
               throw new TaskNotFoundError(404, "No task found matching the criteria", "Task not found");
          }

          return toTaskResponse(task);
     }

}