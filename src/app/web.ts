import express, { Application } from 'express';
import { errorMiddleware } from '../middleware/error-middleware';
import { userRouter } from '../router/user-router';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { taskRouter } from '../router/task-router';

dotenv.config();
export const webApplicaiton: Application = express();

webApplicaiton.use(express.json());
webApplicaiton.use(cookieParser());
webApplicaiton.use("/api/v1/users", userRouter);
webApplicaiton.use("/api/v1/tasks", taskRouter);
webApplicaiton.use(errorMiddleware);