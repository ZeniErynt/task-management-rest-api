import { Task } from "@prisma/client";
import { ZodError } from "zod";
import { TaskRules, toTaskResponse } from "../../../src/model/task";

describe("TaskRules", (): void => {

     it("should accept a valid create request and strip unknown fields", (): void => {
          const request = { title: "Task 1", dueDate: "1700000000000", status: "TODO", user_id: 99 };

          expect(TaskRules.create.parse(request)).toEqual({ title: "Task 1", dueDate: "1700000000000", status: "TODO" });
     });

     it("should reject a create request with an unknown status", (): void => {
          expect(() => TaskRules.create.parse({ title: "Task 1", dueDate: "1", status: "DONE" })).toThrow(ZodError);
     });

     it("should require dueDate on update", (): void => {
          expect(() => TaskRules.update.parse({ title: "Task 1" })).toThrow(ZodError);
     });

     it("should default sort to dueDate ascending", (): void => {
          expect(TaskRules.sort.parse({})).toEqual({ sortBy: "dueDate", order: "asc" });
     });

     it("should fall back to ascending for an unknown order", (): void => {
          expect(TaskRules.sort.parse({ order: "random" })).toEqual({ sortBy: "dueDate", order: "asc" });
          expect(TaskRules.sort.parse({ order: "desc" })).toEqual({ sortBy: "dueDate", order: "desc" });
     });

});

describe("toTaskResponse", (): void => {

     it("should convert dueDate to a number and hide user_id", (): void => {
          const task: Task = { id: 1, title: "Task 1", description: null, dueDate: "1700000000000", status: "TODO", user_id: 7 };

          expect(toTaskResponse(task)).toEqual({ id: 1, title: "Task 1", description: null, dueDate: 1700000000000, status: "TODO" });
     });

});
