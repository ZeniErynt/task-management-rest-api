import { Task, Status, Prisma } from "@prisma/client";
import { ZodType, ZodTypeDef, z } from "zod";

// Domain DTO
export type TaskCreateRequest = {
     readonly title: string;
     readonly description?: string;
     readonly dueDate: string;
     readonly status: Status;
}

export type TaskUpdateRequest = {
     readonly title?: string;
     readonly description?: string;
     readonly dueDate: string;
     readonly status?: Status;
}

export type TaskFilterRequest = {
     readonly status: string;
}

export type TaskSortRequest = {
     readonly sortBy: string;
     readonly order: Prisma.SortOrder;
}

export type TaskResponse = {
     readonly id: number;
     readonly title: string;
     readonly description: string | null;
     readonly dueDate: number;
     readonly status: Status;
}

export function toTaskResponse(task: Task): TaskResponse {
     return {
          id: task.id,
          title: task.title,
          description: task.description,
          dueDate: Number(task.dueDate),
          status: task.status
     };
}

// Domain Rules
export class TaskRules {

     public static readonly create: ZodType<TaskCreateRequest> = z.object({
          title: z.string().min(1).max(255),
          description: z.string().max(1000).optional(),
          dueDate: z.string(),
          status: z.nativeEnum(Status)
     });

     public static readonly update: ZodType<TaskUpdateRequest> = z.object({
          title: z.string().min(1).max(255).optional(),
          description: z.string().max(1000).optional(),
          dueDate: z.string(),
          status: z.nativeEnum(Status).optional()
     });

     public static readonly sort: ZodType<TaskSortRequest, ZodTypeDef, unknown> = z.object({
          sortBy: z.string().catch("dueDate"),
          order: z.nativeEnum(Prisma.SortOrder).catch(Prisma.SortOrder.asc)
     });

}

// Domain Error
export class ErrTask extends Error {

     public constructor(public message: string, public errors: string) {
          super(message);
     }

}

export class TaskNotFoundError extends ErrTask {}

export class TaskInvalidStatusError extends ErrTask {}