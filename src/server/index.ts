import express, { Application, NextFunction, Request, Response } from 'express';

const app: Application = express();
const port = 6677;
const httpServer = app.listen(port);
console.log(`APP Server is running on port: ${port}`);
