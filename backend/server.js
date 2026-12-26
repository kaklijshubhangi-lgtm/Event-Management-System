const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = express();

app.use(cors());
app.use(express.json());

// User Schema
const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  }
});

const User = mongoose.model("User", userSchema);

// Start Server
async function startServer() {
  try {
    const mongoServer = await MongoMemoryServer.create();
    const mongoURI = mongoServer.getUri();

    await mongoose.connect(mongoURI);

    console.log("MongoDB Connected!");

    // Register API
    app.post("/register", async (req, res) => {
      try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
          return res.status(400).json({
            message: "All fields are required"
          });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
          return res.status(400).json({
            message: "Email already registered"
          });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
          fullName,
          email,
          password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
          message: "Registration successful!"
        });

      } catch (error) {
        res.status(500).json({
          message: "Registration failed"
        });
      }
    });

    // Login API
    app.post("/login", async (req, res) => {
      try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
          return res.status(400).json({
            message: "User not found"
          });
        }

        const isMatch = await bcrypt.compare(
          password,
          user.password
        );

        if (!isMatch) {
          return res.status(400).json({
            message: "Invalid password"
          });
        }

        res.json({
          message: "Login successful!",
          user: {
            id: user._id,
            fullName: user.fullName,
            email: user.email
          }
        });

      } catch (error) {
        res.status(500).json({
          message: "Login failed"
        });
      }
    });

    app.get("/", (req, res) => {
      res.send("Event Management API is running!");
    });

    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });

  } catch (error) {
    console.log("Server Error:", error);
  }
}

startServer();