import { createServer } from "node:http";
import { stockResponse } from "./app.js";

const server = createServer((request, response) => {
  const result = stockResponse(request.method, request.url);
  response.writeHead(result.status, {
    "content-type": "application/json",
    "cache-control": "no-store",
    ...result.headers
  });
  response.end(JSON.stringify(result.body) + "\n");
});

server.listen(8080, "127.0.0.1");
