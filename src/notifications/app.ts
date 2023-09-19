import express, { Application } from 'express';
import cors from 'cors';
import 'express-async-errors';
import { router } from './src/router';
import { Server } from 'socket.io';
import { Server as HttpServer, createServer } from 'http';

export namespace Notifications {
  export const server: Application = express();
  const http = createServer(server);
  export const socketServer = new Server(http);

  server.use(
    cors({
      credentials: true,
      origin: '*.alphaguilty.io',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      preflightContinue: true,
      optionsSuccessStatus: 204,
    }),
  );
  server.use(router);
}
