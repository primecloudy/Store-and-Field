const express = require("express");
const fs = require("fs");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

const USERS_FILE = "./users.json";

// Read users
const getUsers = () => {
  if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, "[]");
  return JSON.parse(fs.readFileSync(USERS_FILE));
};

// Save users
const saveUsers = (users) => {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
};

// Login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const users = getUsers();

  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (user) {
    res.json({ success: true, role: user.role, username: user.username });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// Create user
app.post("/api/create-user", (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role)
    return res.status(400).json({ message: "All fields are required" });

  const users = getUsers();
  if (users.find((u) => u.username === username))
    return res.status(400).json({ message: "User already exists" });

  users.push({ username, password, role });
  saveUsers(users);
  res.json({ message: "User created successfully" });
});

// Get all users
app.get("/api/users", (req, res) => {
  const users = getUsers();
  res.json(users);
});

// Delete user
app.delete("/api/delete-user/:username", (req, res) => {
  const { username } = req.params;
  let users = getUsers();

  if (username === "admin")
    return res.status(400).json({ message: "Cannot delete default admin" });

  const filteredUsers = users.filter((u) => u.username !== username);

  if (filteredUsers.length === users.length)
    return res.status(404).json({ message: "User not found" });

  saveUsers(filteredUsers);
  res.json({ message: "User deleted successfully" });
});

// Update user
app.put("/api/update-user/:username", (req, res) => {
  const { username } = req.params;
  const { newUsername, password, role } = req.body;

  let users = getUsers();
  const userIndex = users.findIndex((u) => u.username === username);

  if (userIndex === -1)
    return res.status(404).json({ message: "User not found" });

  if (username === "admin" && newUsername !== "admin")
    return res.status(400).json({ message: "Cannot rename default admin" });

  users[userIndex] = {
    username: newUsername || users[userIndex].username,
    password: password || users[userIndex].password,
    role: role || users[userIndex].role,
  };

  saveUsers(users);
  res.json({ message: "User updated successfully" });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
