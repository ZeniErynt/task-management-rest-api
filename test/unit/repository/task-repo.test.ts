import { PrismaClient } from "@prisma/client";
import { TaskRepository } from "../../../src/repository/task-repository";

describe("TaskRepository", (): void => {

     let prismaTask: Record<"create" | "findMany" | "findFirst" | "update" | "delete", jest.Mock>;
     let taskRepository: TaskRepository;

     beforeEach((): void => {
          prismaTask = { create: jest.fn(), findMany: jest.fn(), findFirst: jest.fn(), update: jest.fn(), delete: jest.fn() };
          taskRepository = new TaskRepository({ task: prismaTask } as unknown as PrismaClient);
     });

     it("should create the task for the given owner", async (): Promise<void> => {
          await taskRepository.create(1, { title: "Task 1", dueDate: "1700000000000", status: "TODO" });

          expect(prismaTask.create).toHaveBeenCalledWith({
               data: { title: "Task 1", dueDate: "1700000000000", status: "TODO", user_id: 1 }
          });
     });

     it("should scope every lookup to the owner", async (): Promise<void> => {
          await taskRepository.findAllByOwner(1);
          await taskRepository.findByIdAndOwner(10, 1);
          await taskRepository.findAllByOwnerAndStatus(1, "TODO");

          expect(prismaTask.findMany).toHaveBeenCalledWith({ where: { user_id: 1 } });
          expect(prismaTask.findFirst).toHaveBeenCalledWith({ where: { id: 10, user_id: 1 } });
          expect(prismaTask.findMany).toHaveBeenCalledWith({ where: { user_id: 1, status: "TODO" } });
     });

     it("should scope update and delete to the owner", async (): Promise<void> => {
          await taskRepository.update(10, 1, { title: "Updated", dueDate: "1700000000000" });
          await taskRepository.delete(10, 1);

          expect(prismaTask.update).toHaveBeenCalledWith({
               where: { id: 10, user_id: 1 },
               data: { title: "Updated", dueDate: "1700000000000" }
          });
          expect(prismaTask.delete).toHaveBeenCalledWith({ where: { id: 10, user_id: 1 } });
     });

     it("should order overdue tasks by dueDate using the given order", async (): Promise<void> => {
          await taskRepository.findOverdueByOwner(1, "desc");

          const query = prismaTask.findMany.mock.calls[0][0];
          expect(query.where.user_id).toBe(1);
          expect(query.orderBy).toEqual({ dueDate: "desc" });
     });

});
