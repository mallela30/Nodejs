import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

/* Fix __dirname for ESM */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* User interface */
interface User {
  id: number;
  name: string;
  email: string;
}

const app = express();
const PORT = 3000;

app.use(express.json());

const dataPath = path.join(__dirname, "data.json");

const readUsers = (): User[] =>
  JSON.parse(fs.readFileSync(dataPath, "utf-8"));

const writeUsers = (users: User[]) =>
  fs.writeFileSync(dataPath, JSON.stringify(users, null, 2));

/* GET */
app.get("/users", (req: Request, res: Response) => {
  res.json(readUsers());
});

/* POST */
app.post("/users", (req: Request, res: Response) => {
  const users = readUsers();
  const newUser: User = { id: users.length + 1, ...req.body };
  users.push(newUser);
  writeUsers(users);
  res.status(201).json(newUser);
});

/* PATCH */
app.patch("/users/:id", (req: Request, res: Response) => {
  const users = readUsers();
  const id = Number(req.params.id);

  const index = users.findIndex(u => u.id === id);
  if (index === -1) return res.status(404).json({ message: "Not found" });

  users[index] = { ...users[index], ...req.body };
  writeUsers(users);

  res.json(users[index]);
});

/* DELETE */
app.delete("/users/:id", (req: Request, res: Response) => {
  const users = readUsers();
  const id = Number(req.params.id);

  writeUsers(users.filter(u => u.id !== id));
  res.json({ message: "Deleted successfully" });
});

/* Start server */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
