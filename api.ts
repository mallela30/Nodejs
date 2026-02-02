// src/index.ts
import express from "express";
import fs from "fs";
import path from "path";

// Define User type
interface User {
  id: number;
  name: string;
  email: string;
  firstname: string;
  lastname: string;
  gender: string;
  jobtitle: string;
}

// Load users from data.json
const dataPath = path.join(__dirname, "data.json");
let users: User[] = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

const app = express();

/* Middleware */
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

/* GET all users */
app.get("/users", (req: Request, res: Response) => {
  res.json(users);
});

/* POST new user */
app.post("/users", (req: any, res: any) => {
  const body = req.body as Omit<User, "id">; // exclude id
  const newUser: User = {  id: users.length + 1 ,...body};

  users.push(newUser);

  fs.writeFile(dataPath, JSON.stringify(users, null, 2), (err) => {
    if (err) {
      console.error("Error writing file:", err);
      return res.status(500).json({ status: "error", message: "Failed to save user" });
    }
    console.log("New user added:", newUser);
    res.status(201).json({ status: "success", user: newUser });
  });
});

/* Start server */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
