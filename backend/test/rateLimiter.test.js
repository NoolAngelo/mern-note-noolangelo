import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import { after, before, test } from "node:test";

import rateLimiter from "../src/middleware/rateLimiter.js";

const app = express();
app.use(rateLimiter);
app.get("/", (_, res) => res.sendStatus(204));

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("limits clients to ten requests per window", async () => {
  const statuses = [];
  for (let i = 0; i < 11; i++) {
    statuses.push((await fetch(baseUrl)).status);
  }
  assert.deepEqual(statuses.slice(0, 10), Array(10).fill(204));
  assert.equal(statuses[10], 429);
});
