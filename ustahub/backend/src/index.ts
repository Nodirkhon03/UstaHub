import { createServer } from 'node:http';

import { app } from './app.js';
import { env } from './config/env.js';
import { createSocketServer } from './socket.js';

const httpServer = createServer(app);

createSocketServer(httpServer);

httpServer.listen(env.PORT, () => {
  console.log(`UstaHub backend listening on port ${env.PORT}`);
});
