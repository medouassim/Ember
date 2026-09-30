import express, { NextFunction, Request, Response } from 'express'
import cors from 'cors'
import helmet from 'helmet';
import morgan from 'morgan';
import authRouter from './routes/auth.route.js';
import lessonsRouter from './routes/lesson.route.js';
import progressRouter from './routes/progress.route.js';
import usersRouter from './routes/users.route.js';
import aiRouter from './routes/ai.route.js';
import codeRouter from './routes/code.route.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import pomodoroRouter from './routes/pomodoro.route.js';
import instructorRouter from './routes/instructor.route.js';
import academiesRouter from './routes/academies.route.js';
import pathsRouter from './routes/paths.route.js';
import inquiriesRouter from './routes/inquiries.route.js';
import platformAdminRouter from './routes/platformAdmin.route.js';

const app = express()
app.set("trust proxy", 1);
//middlewares 

app.use(
  cors({
    credentials: true,
    origin: new RegExp(process.env.CORS_ORIGIN || "http://localhost:3000"),
  }),
);

app.use(helmet());

if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(globalLimiter)

// health check route 
app.get("/", (_req, res) => {
  res.json({
    message: "Ember API is live 🔥",
    version: "1.0.0",
    status: "healthy"
  });
});

// routes
app.use("/auth", authRouter)
app.use("/academies", academiesRouter)
app.use("/lessons", lessonsRouter)
app.use("/progress", progressRouter)
app.use("/users", usersRouter)
app.use("/ai", aiRouter)
app.use("/code", codeRouter)
app.use("/pomodoro", pomodoroRouter)
app.use("/instructor", instructorRouter)
app.use("/paths", pathsRouter)
app.use("/inquiries", inquiriesRouter)
app.use("/admin", platformAdminRouter)

// global error handler 
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

export default app