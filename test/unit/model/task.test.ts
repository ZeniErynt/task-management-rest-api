import { Task } from "@prisma/client";
import { ZodError } from "zod";
import { TaskRules, toTaskResponse } from "../../../src/model/task";

describe("TaskRules", (): void => {

     it("should accept a valid create request and strip unknown fields", (): void => {
          const request = { title: "Task 1", dueDate: "1700000000000", status: "TODO", user_id: 99 };

          expect(TaskRules.create.parse(request)).toEqual({ title: "Task 1", dueDate: new Date(1700000000000), status: "TODO" });
     });

     it("should accept dueDate as epoch milliseconds or an ISO date", (): void => {
          const expected: Date = new Date(1700000000000);

          expect(TaskRules.create.parse({ title: "Task 1", dueDate: 1700000000000, status: "TODO" }).dueDate).toEqual(expected);
          expect(TaskRules.create.parse({ title: "Task 1", dueDate: expected.toISOString(), status: "TODO" }).dueDate).toEqual(expected);
     });

     it("should reject an empty or invalid dueDate", (): void => {
          expect(() => TaskRules.create.parse({ title: "Task 1", dueDate: "", status: "TODO" })).toThrow(ZodError);
          expect(() => TaskRules.create.parse({ title: "Task 1", dueDate: "tomorrow", status: "TODO" })).toThrow(ZodError);
     });

     it("should reject a create request with an unknown status", (): void => {
          expect(() => TaskRules.create.parse({ title: "Task 1", dueDate: "1", status: "DONE" })).toThrow(ZodError);
     });

     it("should allow updating a single field", (): void => {
          expect(TaskRules.update.parse({ title: "Task 1" })).toEqual({ title: "Task 1" });
     });

     it("should accept a filter status in any case", (): void => {
          expect(TaskRules.filter.parse({ status: "todo" })).toEqual({ status: "TODO" });
     });

     it("should reject a missing or unknown filter status", (): void => {
          expect(() => TaskRules.filter.parse({})).toThrow(ZodError);
          expect(() => TaskRules.filter.parse({ status: "DONE" })).toThrow(ZodError);
     });

     it("should list ascending by default and for an unknown order", (): void => {
          expect(TaskRules.list.parse({})).toEqual({ order: "asc" });
          expect(TaskRules.list.parse({ order: "random" })).toEqual({ order: "asc" });
          expect(TaskRules.list.parse({ order: "desc" })).toEqual({ order: "desc" });
     });

});

describe("toTaskResponse", (): void => {

     it("should convert dueDate to epoch milliseconds and hide user_id", (): void => {
          const task: Task = { id: 1, title: "Task 1", description: null, dueDate: new Date(1700000000000), status: "TODO", user_id: 7 };

          expect(toTaskResponse(task)).toEqual({ id: 1, title: "Task 1", description: null, dueDate: 1700000000000, status: "TODO" });
     });

});
