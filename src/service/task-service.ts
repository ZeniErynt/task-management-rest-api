import { Task } from "@prisma/client";
import { TaskRepository } from "../repository/task-repository";
import {
     TaskCreateRequest,
     TaskFilterRequest,
     TaskListRequest,
     TaskResponse,
     TaskUpdateRequest,
     TaskRules,
     toTaskResponse,
     ErrTaskInvalidRequest,
     ErrTaskNotFound
} from "../model/task";

export class TaskService {

     public constructor(private readonly taskRepository: TaskRepository) {}

     public async createTask(userId: number, req: TaskCreateRequest): Promise<TaskResponse> {
          const result = TaskRules.create.safeParse(req);
          if (!result.success) {
               throw new ErrTaskInvalidRequest("Title, description, dueDate, or status is invalid");
          }

          const task: Task = await this.taskRepository.create(userId, result.data);
          return toTaskResponse(task);
     }

     public async getAllTasks(userId: number, req: TaskListRequest): Promise<TaskResponse[]> {
          const result = TaskRules.list.safeParse(req);
          if (!result.success) {
               throw new ErrTaskInvalidRequest("Order must be asc or desc");
          }

          const tasks: Task[] = await this.taskRepository.findAllByOwner(userId, result.data.order);
          return tasks.map(toTaskResponse);
     }

     public async getTaskById(userId: number, taskId: number): Promise<TaskResponse> {
          const task: Task | null = await this.taskRepository.findByIdAndOwner(taskId, userId);
          if (!task) {
               throw new ErrTaskNotFound("Task not found");
          }
          return toTaskResponse(task);
     }

     public async updateTask(userId: number, taskId: number, req: TaskUpdateRequest): Promise<TaskResponse> {
          const result = TaskRules.update.safeParse(req);
          if (!result.success) {
               throw new ErrTaskInvalidRequest("Title, description, dueDate, or status is invalid");
          }

          const existingTask: Task | null = await this.taskRepository.findByIdAndOwner(taskId, userId);
          if (!existingTask) {
               throw new ErrTaskNotFound("Task not found");
          }

          const task: Task = await this.taskRepository.update(taskId, userId, result.data);
          return toTaskResponse(task);
     }

     public async deleteTask(userId: number, taskId: number): Promise<TaskResponse> {
          const existingTask: Task | null = await this.taskRepository.findByIdAndOwner(taskId, userId);
          if (!existingTask) {
               throw new ErrTaskNotFound("Task not found");
          }

          const task: Task = await this.taskRepository.delete(taskId, userId);
          return toTaskResponse(task);
     }

     public async filterTasks(userId: number, req: TaskFilterRequest): Promise<TaskResponse[]> {
          const result = TaskRules.filter.safeParse(req);
          if (!result.success) {
               throw new ErrTaskInvalidRequest("Status must be TODO, PROGRESS, or COMPLETED");
          }

          const tasks: Task[] = await this.taskRepository.findAllByOwnerAndStatus(userId, result.data.status);
          return tasks.map(toTaskResponse);
     }

     public async assignTask(userId: number): Promise<TaskResponse> {
          const task: Task | null = await this.taskRepository.findAssignableByOwner(userId);
          if (!task) {
               throw new ErrTaskNotFound("No overdue task to assign");
          }
          return toTaskResponse(task);
     }

}
