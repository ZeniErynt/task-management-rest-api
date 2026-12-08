import { Task } from "@prisma/client";
import { TaskRepository } from "../../../src/repository/task-repository";
import { TaskService } from "../../../src/service/task-service";
import { ErrTaskInvalidRequest, ErrTaskNotFound, TaskCreateRequest, TaskFilterRequest, TaskListRequest, TaskUpdateRequest } from "../../../src/model/task";

function mockTaskRepository(): jest.Mocked<TaskRepository> {
     return {
          create: jest.fn(),
          findAllByOwner: jest.fn(),
          findByIdAndOwner: jest.fn(),
          findAllByOwnerAndStatus: jest.fn(),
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

          it("should create the task with the validated fields only", async (): Promise<void> => {
               taskRepository.create.mockResolvedValue(task);
               const body = { title: "Task 1", dueDate: "1700000000000", status: "TODO", user_id: 99 } as unknown as TaskCreateRequest;

               await taskService.createTask(1, body);

               expect(taskRepository.create).toHaveBeenCalledWith(1, { title: "Task 1", dueDate: new Date(1700000000000), status: "TODO" });
          });

          it("should reject invalid data with the failing fields before touching the repository", async (): Promise<void> => {
               const body = { title: "", dueDate: "tomorrow", status: "DONE" } as unknown as TaskCreateRequest;

               await expect(taskService.createTask(1, body)).rejects.toThrow(new ErrTaskInvalidRequest("Title, description, dueDate, or status is invalid"));
               expect(taskRepository.create).not.toHaveBeenCalled();
          });

     });

     describe("getAllTasks", (): void => {

          it("should return an empty list when the user has no tasks", async (): Promise<void> => {
               taskRepository.findAllByOwner.mockResolvedValue([]);

               await expect(taskService.getAllTasks(1, {} as TaskListRequest)).resolves.toEqual([]);
               expect(taskRepository.findAllByOwner).toHaveBeenCalledWith(1, "asc");
          });

          it("should return the user's tasks", async (): Promise<void> => {
               taskRepository.findAllByOwner.mockResolvedValue([task]);

               const tasks = await taskService.getAllTasks(1, { order: "desc" });

               expect(taskRepository.findAllByOwner).toHaveBeenCalledWith(1, "desc");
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

               await expect(taskService.getTaskById(2, 10)).rejects.toBeInstanceOf(ErrTaskNotFound);
          });

     });

     describe("updateTask", (): void => {

          it("should not update when the task is not owned by the user", async (): Promise<void> => {
               taskRepository.findByIdAndOwner.mockResolvedValue(null);

               await expect(taskService.updateTask(2, 10, { title: "Hacked" }))
                    .rejects.toBeInstanceOf(ErrTaskNotFound);
               expect(taskRepository.update).not.toHaveBeenCalled();
          });

          it("should update the owned task with the given data", async (): Promise<void> => {
               taskRepository.findByIdAndOwner.mockResolvedValue(task);
               taskRepository.update.mockResolvedValue({ ...task, title: "Updated" });

               const body = { title: "Updated", dueDate: 1700000000000, user_id: 99 } as unknown as TaskUpdateRequest;

               const response = await taskService.updateTask(1, 10, body);

               expect(taskRepository.update).toHaveBeenCalledWith(10, 1, { title: "Updated", dueDate: new Date(1700000000000) });
               expect(response.title).toBe("Updated");
          });

          it("should reject invalid data before touching the repository", async (): Promise<void> => {
               await expect(taskService.updateTask(1, 10, { title: "" })).rejects.toBeInstanceOf(ErrTaskInvalidRequest);
               expect(taskRepository.findByIdAndOwner).not.toHaveBeenCalled();
               expect(taskRepository.update).not.toHaveBeenCalled();
          });

     });

     describe("deleteTask", (): void => {

          it("should not delete when the task is not owned by the user", async (): Promise<void> => {
               taskRepository.findByIdAndOwner.mockResolvedValue(null);

               await expect(taskService.deleteTask(2, 10)).rejects.toBeInstanceOf(ErrTaskNotFound);
               expect(taskRepository.delete).not.toHaveBeenCalled();
          });

     });

     describe("filterTasks", (): void => {

          it("should find the user's tasks with the given status", async (): Promise<void> => {
               taskRepository.findAllByOwnerAndStatus.mockResolvedValue([task]);

               const tasks = await taskService.filterTasks(1, { status: "todo" } as unknown as TaskFilterRequest);

               expect(taskRepository.findAllByOwnerAndStatus).toHaveBeenCalledWith(1, "TODO");
               expect(tasks).toHaveLength(1);
          });

          it("should reject an unknown status before touching the repository", async (): Promise<void> => {
               await expect(taskService.filterTasks(1, { status: "DONE" } as unknown as TaskFilterRequest)).rejects.toBeInstanceOf(ErrTaskInvalidRequest);
               expect(taskRepository.findAllByOwnerAndStatus).not.toHaveBeenCalled();
          });

     });

     describe("assignTask", (): void => {

          it("should reject when there is no assignable task", async (): Promise<void> => {
               taskRepository.findAssignableByOwner.mockResolvedValue(null);

               await expect(taskService.assignTask(1)).rejects.toBeInstanceOf(ErrTaskNotFound);
          });

     });

});
