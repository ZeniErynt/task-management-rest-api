import { Status, Task } from "@prisma/client";
import { CreateRequest, DeleteRequest, FilterRequest, SortingRequest, TaskOperationOutcome, UpdateRequest, convertToTaskResponseOutcome } from "../model/task-management";
import { Validation } from "../validation/validation";
import { TaskValidationRules } from "../validation/task-validation";
import { prismaClient } from "../app/database";
import { ResponseError } from "../error/response-error";
import { ZodError } from "zod";

export class TaskService {

     public static async createTask(createRequest: CreateRequest): Promise<TaskOperationOutcome | ZodError> {
          Validation.validate(TaskValidationRules.CREATE_TASK_VALIDATION_RULES, createRequest);

          const createRecord: Task = await prismaClient.task.create({
               data: createRequest
          });

          return convertToTaskResponseOutcome(createRecord);
     }

     public static async getAllTasks(userId: number): Promise<TaskOperationOutcome[]> {
          const findTasksByUserId: Task[] = await prismaClient.task.findMany({
               where: { user_id: userId }
          });

          if (findTasksByUserId.length < 1) {
               throw new ResponseError(404, "No task found matching the criteria", "Task not found");
          }

          return findTasksByUserId.map(record => convertToTaskResponseOutcome(record));
     }

     public static async getTaskByID(taskId: number): Promise<TaskOperationOutcome | ResponseError> {
          const findTasksById: Task | null = await prismaClient.task.findFirst({
               where: { id: taskId }
          });

          if (!findTasksById) {
               throw new ResponseError(404, "No task found matching the criteria", "Task not found");
          }

          return convertToTaskResponseOutcome(findTasksById);
     }

     public static async updateTask(updateRequest: UpdateRequest): Promise<TaskOperationOutcome | ResponseError | ZodError> {
          Validation.validate(TaskValidationRules.UPDATED_VALIDATION_RULES, updateRequest);

          const checkTaskMustExist: Task | null = await prismaClient.task.findFirst({
               where: { id: updateRequest.id, user_id: updateRequest.user_id }
          });

          if (!checkTaskMustExist) {
               throw new ResponseError(404, "Rejected to update a task", "Task not found");
          }

          const updateRecordTask: Task = await prismaClient.task.update({
               where: { id: checkTaskMustExist.id, user_id: checkTaskMustExist.user_id }, 
               data: updateRequest
          });

          return convertToTaskResponseOutcome(updateRecordTask);
     }

     public static async deleteTask(deleteRequest: DeleteRequest): Promise<TaskOperationOutcome | ResponseError> {
          const checkTaskMustExist: Task | null = await prismaClient.task.findFirst({
               where: { id: deleteRequest.taskId, user_id: deleteRequest.userId }
          });

          if (!checkTaskMustExist) {
               throw new ResponseError(404, "Rejected to delete a task", "Task not found");
          }

          const deleteRecordTask: Task = await prismaClient.task.delete({
               where: { id: checkTaskMustExist.id, user_id: checkTaskMustExist.user_id }
          });

          return convertToTaskResponseOutcome(deleteRecordTask);
     }

     public static async filterTasks(filterRequest: FilterRequest): Promise<TaskOperationOutcome[]> {
          const statusEmumValue: Status = 
               Status[filterRequest.status.toUpperCase() as keyof typeof Status];

          if (!statusEmumValue) {
               throw new ResponseError(404, "Invalid status query parameter", 
                    "The status parameter must be one of the following values: TODO, PROGRESS, COMPLETED");
          }

          const filterTaskByStatus: Task[] = await prismaClient.task.findMany({
               where: { user_id: filterRequest.userId, status: statusEmumValue }
          });

          if (filterTaskByStatus.length < 1) {
               throw new ResponseError(404, "No task found matching the criteria", "Tasks not found");
          }

          return filterTaskByStatus.map(record => convertToTaskResponseOutcome(record));
     }

     public static async sortingTasks(sortingRequest: SortingRequest): Promise<TaskOperationOutcome[]> {
          const sortTaskByDueDate: Task[] = await prismaClient.task.findMany({
               where: {
                    AND: [
                         {
                              user_id: sortingRequest.userId, // Cari berdasarkan user id yang diberikan
                         },
                         {
                              dueDate: {
                                   lte: String(Date.now()) // Cari berdasarkan tanggal jatuh tempo yang lebih awal atau sama dengan tanggal sekarang
                              }
                         }
                    ]
               },
               orderBy: [
                    {
                         dueDate: sortingRequest.order // Urutkan tasks berdasarkan dueDate (asc/desc) berdasarkan order yang diberkan default (asc)
                    }
               ]
          });

          // Jika tidak ada task yang ditemukan, berikan ResponseError
          if (sortTaskByDueDate.length < 1) {
               throw new ResponseError(404, "No task found matching the criteria", "Tasks not found");
          }

          return sortTaskByDueDate.map(record => convertToTaskResponseOutcome(record));
     }

     public static async assignTask(userId: number): Promise<TaskOperationOutcome | ResponseError> {
          const foundTasksInDatabase: Task | null= await prismaClient.task.findFirst({
               where: {
                    AND: [
                         {    
                              user_id: userId, // Cari tasks berdasarkan user id yang diberikan
                         },
                         {
                              dueDate: {
                                   lte: String(Date.now()) // Cari berdasarkan dengan tanggal jatuh tempo yang lebih awal atau sama dengan tanggal sekarang
                              }
                         }
                    ],
                    OR: [
                         {
                              description: {
                                   startsWith: " " // Cari berdasarkan kondisi dengan deskripsi yang dimulai dengan string tertentu
                              }
                         },
                         {
                              status: {
                                   not: "COMPLETED" // @status: Cari task yang statusnya bukan "COMPLETED"
                              }
                         }
                    ]
               }
          });

          if (!foundTasksInDatabase) {
               throw new ResponseError(404, "No task found matching the criteria", "Task not found")
          }

          return convertToTaskResponseOutcome(foundTasksInDatabase);
     }

}