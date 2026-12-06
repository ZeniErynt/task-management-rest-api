import express, { Application } from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { errorMiddleware } from './middleware/error-middleware';
import { userRouter } from './router/user-router';
import { taskRouter } from './router/task-router';

dotenv.config();
export const app: Application = express();

app.use(express.json());
app.use(cookieParser());
app.use("/api/v1/users", userRouter);
app.use("/api/v1/tasks", taskRouter);
app.use(errorMiddleware);

// Cuma listen kalau dijalankan langsung (node dist/server.js), bukan saat di-import sama test
if (require.main === module) {
     app.listen(3000, (): void => {
          console.info("Server running on port 3000");
     });
}