import { NextFunction, Response } from "express";
import { TaskController } from "../../../src/controller/task-controller";
import { AuthRequest } from "../../../src/middleware/auth-middleware";
import { TaskService } from "../../../src/service/task-service";
import { ErrTaskInvalidRequest, ErrTaskNotFound, TaskResponse } from "../../../src/model/task";

const task: TaskResponse = { id: 10, title: "Task 1", description: null, dueDate: 1700000000000, status: "TODO" };

function mockTaskService(): jest.Mocked<TaskService> {
     return {
          createTask: jest.fn(),
          getAllTasks: jest.fn(),
          getTaskById: jest.fn(),
          updateTask: jest.fn(),
          deleteTask: jest.fn(),
          filterTasks: jest.fn(),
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

     const notFound: ErrTaskNotFound = new ErrTaskNotFound("Task not found");

     let taskService: jest.Mocked<TaskService>;
     let taskController: TaskController;
     let next: NextFunction;

     beforeEach((): void => {
          taskService = mockTaskService();
          taskController = new TaskController(taskService);
          next = jest.fn();
     });

     describe("createTask", (): void => {

          it("should pass the body to the service for the authenticated user and answer 201", async (): Promise<void> => {
               const res: Response = mockResponse();
               const body = { title: "Task 1", dueDate: "1700000000000", status: "TODO" };
               taskService.createTask.mockResolvedValue(task);

               await taskController.createTask(mockRequest({ body }), res, next);

               expect(taskService.createTask).toHaveBeenCalledWith(1, body);
               expect(res.status).toHaveBeenCalledWith(201);
               expect(sentBody(res).data).toEqual(task);
          });

          it("should forward a validation error from the service", async (): Promise<void> => {
               const error = new ErrTaskInvalidRequest("Title, description, dueDate, or status is invalid");
               taskService.createTask.mockRejectedValue(error);

               await taskController.createTask(mockRequest({ body: { title: "" } }), mockResponse(), next);

               expect(next).toHaveBeenCalledWith(error);
          });

     });

     describe("getAllTasks", (): void => {

          it("should return every task of the authenticated user", async (): Promise<void> => {
               const res: Response = mockResponse();
               taskService.getAllTasks.mockResolvedValue([task]);

               await taskController.getAllTasks(mockRequest(), res, next);

               expect(taskService.getAllTasks).toHaveBeenCalledWith(1, {});
               expect(sentBody(res).data).toEqual([task]);
          });

          it("should pass the order query to the service", async (): Promise<void> => {
               taskService.getAllTasks.mockResolvedValue([task]);

               await taskController.getAllTasks(mockRequest({ query: { order: "desc" } }), mockResponse(), next);

               expect(taskService.getAllTasks).toHaveBeenCalledWith(1, { order: "desc" });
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

          it("should update the task by the id in the path with the body", async (): Promise<void> => {
               taskService.updateTask.mockResolvedValue(task);

               await taskController.updateTask(mockRequest({ params: { taskId: "10" }, body: { title: "Updated" } }), mockResponse(), next);

               expect(taskService.updateTask).toHaveBeenCalledWith(1, 10, { title: "Updated" });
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
               expect(sentBody(res).data).toEqual(task);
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

          it("should forward a service error", async (): Promise<void> => {
               const error: Error = new Error("Database is down");
               taskService.filterTasks.mockRejectedValue(error);

               await taskController.filterTasks(mockRequest({ query: { status: "TODO" } }), mockResponse(), next);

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
