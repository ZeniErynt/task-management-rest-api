import { Task, Status, Prisma } from "@prisma/client";
import { ZodType, ZodTypeDef, z } from "zod";

// Domain DTO
export type TaskCreateRequest = {
     readonly title: string;
     readonly description?: string;
     readonly dueDate: Date;
     readonly status: Status;
}

export type TaskUpdateRequest = {
     readonly title?: string;
     readonly description?: string;
     readonly dueDate?: Date;
     readonly status?: Status;
}

export type TaskFilterRequest = {
     readonly status: Status;
}

export type TaskListRequest = {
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
          dueDate: task.dueDate.getTime(),
          status: task.status
     };
}

// Domain Rules
// dueDate accepts epoch milliseconds (as a number or a numeric string) or an ISO 8601 date, and becomes a Date
export class TaskRules {

     public static readonly create: ZodType<TaskCreateRequest, ZodTypeDef, unknown> = z.object({
          title: z.string().min(1).max(255),
          description: z.string().max(1000).optional(),
          dueDate: z.union([
               z.number().int().nonnegative(),
               z.string().regex(/^\d+$/).transform(Number),
               z.string().datetime({ offset: true })
          ]).transform((value): Date => new Date(value)),
          status: z.nativeEnum(Status)
     });

     public static readonly update: ZodType<TaskUpdateRequest, ZodTypeDef, unknown> = z.object({
          title: z.string().min(1).max(255).optional(),
          description: z.string().max(1000).optional(),
          dueDate: z.union([
               z.number().int().nonnegative(),
               z.string().regex(/^\d+$/).transform(Number),
               z.string().datetime({ offset: true })
          ]).transform((value): Date => new Date(value)).optional(),
          status: z.nativeEnum(Status).optional()
     });

     // Case-insensitive, so ?status=todo works too
     public static readonly filter: ZodType<TaskFilterRequest, ZodTypeDef, unknown> = z.object({
          status: z.string().toUpperCase().pipe(z.nativeEnum(Status))
     });

     // Tasks are always listed by due date, ascending unless ?order=desc
     public static readonly list: ZodType<TaskListRequest, ZodTypeDef, unknown> = z.object({
          order: z.nativeEnum(Prisma.SortOrder).catch(Prisma.SortOrder.asc)
     });

}

// Domain Error
export class ErrTask extends Error {}

export class ErrTaskInvalidRequest extends ErrTask {}

export class ErrTaskNotFound extends ErrTask {}