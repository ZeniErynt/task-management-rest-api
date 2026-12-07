import { NextFunction, Response } from "express";
import { ZodError } from "zod";
import { TaskController } from "../../../src/controller/task-controller";
import { AuthRequest } from "../../../src/middleware/auth-middleware";
import { TaskService } from "../../../src/service/task-service";
import { TaskNotFoundError, TaskResponse } from "../../../src/model/task";

const task: TaskResponse = { id: 10, title: "Task 1", description: null, dueDate: 1700000000000, status: "TODO" };

function mockTaskService(): jest.Mocked<TaskService> {
     return {
          createTask: jest.fn(),
          getAllTasks: jest.fn(),
          getTaskById: jest.fn(),
          updateTask: jest.fn(),
          deleteTask: jest.fn(),
          filterTasks: jest.fn(),
          sortTasks: jest.fn(),
          assignTask: jest.fn()
     } as unknown as jest.Mocked<TaskService>;
}

function mockRequest(parts: { body?: unknown; params?: object; query?: object } = {}): AuthRequest {
     return { body: {}, params: {}, query: {}, ...parts, userId: 1 } as unknown as AuthRequest;
}

function mockResponse(): Response {
     const res = { status: jest.fn(), json: jest.fn() };
     res.status.mockReturnValue(res);
     return res as unknown as Response;
}

function sentBody(res: Response) {
     return jest.mocked(res.json).mock.calls[0][0];
}

describe("TaskController", (): void => {

     const notFound: TaskNotFoundError = new TaskNotFoundError("No task found matching the criteria", "Task not found");

     let taskService: jest.Mocked<TaskService>;
     let taskController: TaskController;
     let next: NextFunction;

     beforeEach((): void => {
          taskService = mockTaskService();
          taskController = new TaskController(taskService);
          next = jest.fn();
     });

     describe("createTask", (): void => {

          it("should create the task for the authenticated user with the validated fields only", async (): Promise<void> => {
               const res: Response = mockResponse();
               taskService.createTask.mockResolvedValue(task);

               await taskController.createTask(mockRequest({ body: { title: "Task 1", dueDate: "1700000000000", status: "TODO", user_id: 99 } }), res, next);

               expect(taskService.createTask).toHaveBeenCalledWith(1, { title: "Task 1", dueDate: new Date(1700000000000), status: "TODO" });
               expect(sentBody(res).data).toEqual(task);
          });

          it("should forward a validation error without calling the service", async (): Promise<void> => {
               await taskController.createTask(mockRequest({ body: { title: "" } }), mockResponse(), next);

               expect(taskService.createTask).not.toHaveBeenCalled();
               expect(jest.mocked(next).mock.calls[0][0]).toBeInstanceOf(ZodError);
          });

     });

     describe("getAllTasks", (): void => {

          it("should return every task of the authenticated user", async (): Promise<void> => {
               const res: Response = mockResponse();
               taskService.getAllTasks.mockResolvedValue([task]);

               await taskController.getAllTasks(mockRequest(), res, next);

               expect(taskService.getAllTasks).toHaveBeenCalledWith(1);
               expect(taskService.sortTasks).not.toHaveBeenCalled();
               expect(sentBody(res).data).toEqual([task]);
          });

          it("should sort when the order query is given", async (): Promise<void> => {
               taskService.sortTasks.mockResolvedValue([task]);

               await taskController.getAllTasks(mockRequest({ query: { order: "desc" } }), mockResponse(), next);

               expect(taskService.sortTasks).toHaveBeenCalledWith(1, { order: "desc" });
               expect(taskService.getAllTasks).not.toHaveBeenCalled();
          });

          it("should forward a service error", async (): Promise<void> => {
               const error: Error = new Error("Database is down");
               taskService.getAllTasks.mockRejectedValue(error);

               await taskController.getAllTasks(mockRequest(), mockResponse(), next);

               expect(next).toHaveBeenCalledWith(error);
          });

     });

     describe("getTaskById", (): void => {

          it("should get the task by the id in the path", async (): Promise<void> => {
               taskService.getTaskById.mockResolvedValue(task);

               await taskController.getTaskById(mockRequest({ params: { taskId: "10" } }), mockResponse(), next);

               expect(taskService.getTaskById).toHaveBeenCalledWith(1, 10);
          });

          it("should forward a service error", async (): Promise<void> => {
               taskService.getTaskById.mockRejectedValue(notFound);

               await taskController.getTaskById(mockRequest({ params: { taskId: "10" } }), mockResponse(), next);

               expect(next).toHaveBeenCalledWith(notFound);
          });

     });

     describe("updateTask", (): void => {

          it("should update the task by the id in the path with the validated fields only", async (): Promise<void> => {
               taskService.updateTask.mockResolvedValue(task);

               await taskController.updateTask(mockRequest({ params: { taskId: "10" }, body: { title: "Updated", dueDate: 1700000000000, user_id: 99 } }), mockResponse(), next);

               expect(taskService.updateTask).toHaveBeenCalledWith(1, 10, { title: "Updated", dueDate: new Date(1700000000000) });
          });

          it("should forward a service error", async (): Promise<void> => {
               taskService.updateTask.mockRejectedValue(notFound);

               await taskController.updateTask(mockRequest({ params: { taskId: "10" }, body: { dueDate: 1700000000000 } }), mockResponse(), next);

               expect(next).toHaveBeenCalledWith(notFound);
          });

     });

     describe("deleteTask", (): void => {

          it("should delete the task by the id in the path", async (): Promise<void> => {
               const res: Response = mockResponse();
               taskService.deleteTask.mockResolvedValue(task);

               await taskController.deleteTask(mockRequest({ params: { taskId: "10" } }), res, next);

               expect(taskService.deleteTask).toHaveBeenCalledWith(1, 10);
               expect(sentBody(res).data).toBe("OK");
          });

          it("should forward a service error", async (): Promise<void> => {
               taskService.deleteTask.mockRejectedValue(notFound);

               await taskController.deleteTask(mockRequest({ params: { taskId: "10" } }), mockResponse(), next);

               expect(next).toHaveBeenCalledWith(notFound);
          });

     });

     describe("filterTasks", (): void => {

          it("should pass the status query to the service", async (): Promise<void> => {
               taskService.filterTasks.mockResolvedValue([task]);

               await taskController.filterTasks(mockRequest({ query: { status: "todo" } }), mockResponse(), next);

               expect(taskService.filterTasks).toHaveBeenCalledWith(1, { status: "todo" });
          });

          it("should pass an empty status when the query is missing", async (): Promise<void> => {
               taskService.filterTasks.mockResolvedValue([]);

               await taskController.filterTasks(mockRequest(), mockResponse(), next);

               expect(taskService.filterTasks).toHaveBeenCalledWith(1, { status: "" });
          });

          it("should forward a service error", async (): Promise<void> => {
               const error: Error = new Error("Invalid status query parameter");
               taskService.filterTasks.mockRejectedValue(error);

               await taskController.filterTasks(mockRequest({ query: { status: "SALAH" } }), mockResponse(), next);

               expect(next).toHaveBeenCalledWith(error);
          });

     });

     describe("sortTasks", (): void => {

          it("should forward a service error", async (): Promise<void> => {
               const error: Error = new Error("Database is down");
               taskService.sortTasks.mockRejectedValue(error);

               await taskController.sortTasks(mockRequest({ query: { order: "asc" } }), mockResponse(), next);

               expect(next).toHaveBeenCalledWith(error);
          });

     });

     describe("assignTask", (): void => {

          it("should return the assignable task of the authenticated user", async (): Promise<void> => {
               const res: Response = mockResponse();
               taskService.assignTask.mockResolvedValue(task);

               await taskController.assignTask(mockRequest(), res, next);

               expect(taskService.assignTask).toHaveBeenCalledWith(1);
               expect(sentBody(res).data).toEqual(task);
          });

          it("should forward a service error", async (): Promise<void> => {
               taskService.assignTask.mockRejectedValue(notFound);

               await taskController.assignTask(mockRequest(), mockResponse(), next);

               expect(next).toHaveBeenCalledWith(notFound);
          });

     });

});
