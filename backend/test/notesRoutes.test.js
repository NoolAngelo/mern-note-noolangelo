import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import { after, before, test } from "node:test";

import noteRoutes from "../src/routes/notesRoutes.js";

const app = express();
app.use(express.json());
app.use("/api/notes", noteRoutes);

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

test("rejects malformed note IDs", async () => {
  const response = await fetch(`${baseUrl}/api/notes/not-an-object-id`);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: "Invalid note ID" });
});

test("rejects blank note fields without writing to the database", async () => {
  const response = await fetch(`${baseUrl}/api/notes`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "   ", content: "body" }),
  });
  assert.equal(response.status, 400);
});
