import { Prisma, PrismaClient, Status, Task } from "@prisma/client";
import { TaskCreateRequest, TaskUpdateRequest } from "../model/task";

export class TaskRepository {

     public constructor(private readonly prismaClient: PrismaClient) {}

     public create(userId: number, data: TaskCreateRequest): Promise<Task> {
          return this.prismaClient.task.create({ data: { ...data, user_id: userId } });
     }

     public findAllByOwner(userId: number): Promise<Task[]> {
          return this.prismaClient.task.findMany({ where: { user_id: userId } });
     }

     public findByIdAndOwner(taskId: number, userId: number): Promise<Task | null> {
          return this.prismaClient.task.findFirst({ where: { id: taskId, user_id: userId } });
     }

     public findAllByOwnerAndStatus(userId: number, status: Status): Promise<Task[]> {
          return this.prismaClient.task.findMany({ where: { user_id: userId, status } });
     }

     public findOverdueByOwner(userId: number, order: Prisma.SortOrder): Promise<Task[]> {
          return this.prismaClient.task.findMany({
               where: { user_id: userId, dueDate: { lte: String(Date.now()) } },
               orderBy: { dueDate: order }
          });
     }

     public findAssignableByOwner(userId: number): Promise<Task | null> {
          return this.prismaClient.task.findFirst({
               where: {
                    user_id: userId,
                    dueDate: { lte: String(Date.now()) },
                    OR: [
                         { description: { startsWith: " " } },
                         { status: { not: "COMPLETED" } }
                    ]
               }
          });
     }

     public update(taskId: number, userId: number, data: TaskUpdateRequest): Promise<Task> {
          return this.prismaClient.task.update({ where: { id: taskId, user_id: userId }, data });
     }

     public delete(taskId: number, userId: number): Promise<Task> {
          return this.prismaClient.task.delete({ where: { id: taskId, user_id: userId } });
     }

}
