import { Status, Task } from "@prisma/client";
import { TaskRepository } from "../repository/task-repository";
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

     public constructor(private readonly taskRepository: TaskRepository) {}

     public async createTask(userId: number, req: TaskCreateRequest): Promise<TaskResponse> {
          const task: Task = await this.taskRepository.create(userId, req);

          return toTaskResponse(task);
     }

     public async getAllTasks(userId: number): Promise<TaskResponse[]> {
          const tasks: Task[] = await this.taskRepository.findAllByOwner(userId);

          if (tasks.length < 1) {
               throw new TaskNotFoundError("No task found matching the criteria", "Task not found");
          }

          return tasks.map(toTaskResponse);
     }

     public async getTaskById(userId: number, taskId: number): Promise<TaskResponse> {
          const task: Task | null = await this.taskRepository.findByIdAndOwner(taskId, userId);

          if (!task) {
               throw new TaskNotFoundError("No task found matching the criteria", "Task not found");
          }

          return toTaskResponse(task);
     }

     public async updateTask(userId: number, taskId: number, req: TaskUpdateRequest): Promise<TaskResponse> {
          const existingTask: Task | null = await this.taskRepository.findByIdAndOwner(taskId, userId);

          if (!existingTask) {
               throw new TaskNotFoundError("Rejected to update a task", "Task not found");
          }

          const task: Task = await this.taskRepository.update(existingTask.id, existingTask.user_id, req);

          return toTaskResponse(task);
     }

     public async deleteTask(userId: number, taskId: number): Promise<TaskResponse> {
          const existingTask: Task | null = await this.taskRepository.findByIdAndOwner(taskId, userId);

          if (!existingTask) {
               throw new TaskNotFoundError("Rejected to delete a task", "Task not found");
          }

          const task: Task = await this.taskRepository.delete(existingTask.id, existingTask.user_id);

          return toTaskResponse(task);
     }

     public async filterTasks(userId: number, req: TaskFilterRequest): Promise<TaskResponse[]> {
          const status: Status | undefined = Object.values(Status).find(value => value === req.status.toUpperCase());

          if (!status) {
               throw new TaskInvalidStatusError("Invalid status query parameter",
                    "The status parameter must be one of the following values: TODO, PROGRESS, COMPLETED");
          }

          const tasks: Task[] = await this.taskRepository.findAllByOwnerAndStatus(userId, status);

          if (tasks.length < 1) {
               throw new TaskNotFoundError("No task found matching the criteria", "Tasks not found");
          }

          return tasks.map(toTaskResponse);
     }

     public async sortTasks(userId: number, req: TaskSortRequest): Promise<TaskResponse[]> {
          const tasks: Task[] = await this.taskRepository.findOverdueByOwner(userId, req.order);

          if (tasks.length < 1) {
               throw new TaskNotFoundError("No task found matching the criteria", "Tasks not found");
          }

          return tasks.map(toTaskResponse);
     }

     public async assignTask(userId: number): Promise<TaskResponse> {
          const task: Task | null = await this.taskRepository.findAssignableByOwner(userId);

          if (!task) {
               throw new TaskNotFoundError("No task found matching the criteria", "Task not found");
          }

          return toTaskResponse(task);
     }

}
