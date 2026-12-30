// Local stand-in for the AIDraw API. All users and rooms here are made up.
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const TOKEN = "mock-token";
const rooms = [
  { id: "3f1c2a90-5d7e-4b8a-9c11-0a2b3c4d5e6f", name: "Sprint planning", createdAt: "2026-12-14T09:30:00.000Z" },
  { id: "b7e4d812-1a3f-4c56-8d20-6f7a8b9c0d1e", name: "Onboarding flow sketches", createdAt: "2026-12-02T15:10:00.000Z" },
];

createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    res.end(JSON.stringify(body));
  };
  if (req.method === "OPTIONS") return send(200, {});

  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = raw ? JSON.parse(raw) : {};
  const route = `${req.method} ${req.url}`;

  if (route === "POST /login") {
    return body.username === "demo" && body.password === "demo-pass"
      ? send(200, { token: TOKEN, username: "demo" })
      : send(401, { message: "Invalid credentials" });
  }
  if (req.headers.authorization !== TOKEN) return send(401, { message: "Unauthorized" });
  if (route === "GET /my-rooms") return send(200, rooms);
  if (route === "POST /create-room") {
    const room = { id: randomUUID(), name: body.name, createdAt: new Date().toISOString() };
    rooms.unshift(room);
    return send(201, room);
  }
  if (route.startsWith("POST /join-room/")) {
    const room = rooms.find((r) => r.id === req.url.split("/").pop());
    return room ? send(200, room) : send(404, { message: "Room not found" });
  }
  send(404, { message: "Not found" });
}).listen(3002, "127.0.0.1", () => console.log("mock API on http://localhost:3002"));
