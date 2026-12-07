import { Task } from "@prisma/client";
import { TaskRepository } from "../../../src/repository/task-repository";
import { TaskService } from "../../../src/service/task-service";
import { TaskInvalidStatusError, TaskNotFoundError } from "../../../src/model/task";

function mockTaskRepository(): jest.Mocked<TaskRepository> {
     return {
          create: jest.fn(),
          findAllByOwner: jest.fn(),
          findByIdAndOwner: jest.fn(),
          findAllByOwnerAndStatus: jest.fn(),
          findAllByOwnerSortedByDueDate: jest.fn(),
          findAssignableByOwner: jest.fn(),
          update: jest.fn(),
          delete: jest.fn()
     } as unknown as jest.Mocked<TaskRepository>;
}

const task: Task = { id: 10, title: "Task 1", description: null, dueDate: new Date(1700000000000), status: "TODO", user_id: 1 };

describe("TaskService", (): void => {

     let taskRepository: jest.Mocked<TaskRepository>;
     let taskService: TaskService;

     beforeEach((): void => {
          taskRepository = mockTaskRepository();
          taskService = new TaskService(taskRepository);
     });

     describe("createTask", (): void => {

          it("should create the task for the given user", async (): Promise<void> => {
               taskRepository.create.mockResolvedValue(task);

               await taskService.createTask(1, { title: "Task 1", dueDate: new Date(1700000000000), status: "TODO" });

               expect(taskRepository.create).toHaveBeenCalledWith(1, { title: "Task 1", dueDate: new Date(1700000000000), status: "TODO" });
          });

     });

     describe("getAllTasks", (): void => {

          it("should return an empty list when the user has no tasks", async (): Promise<void> => {
               taskRepository.findAllByOwner.mockResolvedValue([]);

               await expect(taskService.getAllTasks(1)).resolves.toEqual([]);
          });

          it("should return the user's tasks", async (): Promise<void> => {
               taskRepository.findAllByOwner.mockResolvedValue([task]);

               const tasks = await taskService.getAllTasks(1);

               expect(taskRepository.findAllByOwner).toHaveBeenCalledWith(1);
               expect(tasks).toHaveLength(1);
          });

     });

     describe("getTaskById", (): void => {

          it("should look up the task by id and owner", async (): Promise<void> => {
               taskRepository.findByIdAndOwner.mockResolvedValue(task);

               await taskService.getTaskById(1, 10);

               expect(taskRepository.findByIdAndOwner).toHaveBeenCalledWith(10, 1);
          });

          it("should reject when the task belongs to someone else or does not exist", async (): Promise<void> => {
               taskRepository.findByIdAndOwner.mockResolvedValue(null);

               await expect(taskService.getTaskById(2, 10)).rejects.toBeInstanceOf(TaskNotFoundError);
          });

     });

     describe("updateTask", (): void => {

          it("should not update when the task is not owned by the user", async (): Promise<void> => {
               taskRepository.findByIdAndOwner.mockResolvedValue(null);

               await expect(taskService.updateTask(2, 10, { title: "Hacked", dueDate: new Date(1) }))
                    .rejects.toBeInstanceOf(TaskNotFoundError);
               expect(taskRepository.update).not.toHaveBeenCalled();
          });

          it("should update the owned task with the given data", async (): Promise<void> => {
               taskRepository.findByIdAndOwner.mockResolvedValue(task);
               taskRepository.update.mockResolvedValue({ ...task, title: "Updated" });

               const response = await taskService.updateTask(1, 10, { title: "Updated", dueDate: new Date(1700000000000) });

               expect(taskRepository.update).toHaveBeenCalledWith(10, 1, { title: "Updated", dueDate: new Date(1700000000000) });
               expect(response.title).toBe("Updated");
          });

     });

     describe("deleteTask", (): void => {

          it("should not delete when the task is not owned by the user", async (): Promise<void> => {
               taskRepository.findByIdAndOwner.mockResolvedValue(null);

               await expect(taskService.deleteTask(2, 10)).rejects.toBeInstanceOf(TaskNotFoundError);
               expect(taskRepository.delete).not.toHaveBeenCalled();
          });

     });

     describe("filterTasks", (): void => {

          it("should reject an unknown status", async (): Promise<void> => {
               await expect(taskService.filterTasks(1, { status: "DONE" })).rejects.toBeInstanceOf(TaskInvalidStatusError);
               expect(taskRepository.findAllByOwnerAndStatus).not.toHaveBeenCalled();
          });

          it("should accept a lowercase status", async (): Promise<void> => {
               taskRepository.findAllByOwnerAndStatus.mockResolvedValue([task]);

               await taskService.filterTasks(1, { status: "todo" });

               expect(taskRepository.findAllByOwnerAndStatus).toHaveBeenCalledWith(1, "TODO");
          });

     });

     describe("sortTasks", (): void => {

          it("should pass the requested order to the repository", async (): Promise<void> => {
               taskRepository.findAllByOwnerSortedByDueDate.mockResolvedValue([task]);

               await taskService.sortTasks(1, { order: "desc" });

               expect(taskRepository.findAllByOwnerSortedByDueDate).toHaveBeenCalledWith(1, "desc");
          });

     });

     describe("assignTask", (): void => {

          it("should reject when there is no assignable task", async (): Promise<void> => {
               taskRepository.findAssignableByOwner.mockResolvedValue(null);

               await expect(taskService.assignTask(1)).rejects.toBeInstanceOf(TaskNotFoundError);
          });

     });

});
