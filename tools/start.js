// Shows the lessons on this computer: npm start. For another port: npm start 9000

import { serve } from "./serve.js";

const port = Number(process.argv[2] ?? 8771);
try {
  await serve(port);
  console.log(`The lessons are at http://localhost:${port}\nTo stop, press Ctrl and C.`);
} catch (error) {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(`Port ${port} is taken. Try another one: npm start ${port + 1}`);
  process.exitCode = 1;
}
