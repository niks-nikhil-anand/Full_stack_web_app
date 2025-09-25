import express from "express";
import { User } from "../models/userModels.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import verifyToken from "../middleware/authMiddleware.js";
import { connectDB } from "../lib/connectDB.js";

const router = express.Router();

// Protect profile

router.get("/profile", verifyToken, (req, res) => {
  try {
    const user = req.user;

    return res.status(200).json({
      mesaage: "User is authenticated ",
      user,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error",
    });
  }
});

// Login Route
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "email or password is missing" });
    }
    // check email exits or not?
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        error: "user not found",
      });
    }
    // check password match or not?
    const isPasswordOk = await bcrypt.compare(password, user?.password);
    if (!isPasswordOk) {
      return res.status(400).json({ error: "Password is incorrect" });
    }
    // create a jwt token
    const token = jwt.sign(
      { id: user?.id, email: user?.email },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" }
    );

    if (!token) {
      return res.status(400).json({
        error: "Cannot able to generate token",
      });
    }
    // save token in the cookie

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV == "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({ message: "Login successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error",
    });
  }
});

// register Route
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        error: "name , email or password is missing",
      });
    }
    console.log(name);
    console.log(email);
    console.log(password);
    // Connect DB
    console.log("Databse is connecting");
    await connectDB();
    console.log("Databse is connected");

    //check isUser available
    const isUser = await User.findOne({ email });
    if (isUser) {
      return res.status(409).json({
        error: "User already exists",
      });
    }

    // Hash the password using bcrypt

    const hashedPassword = await bcrypt.hash(password, 10);
    if (!hashedPassword) {
      return res.status(400).json({
        error: "error in hashing password",
      });
    }

    // save the user in DB
    const user = new User({
      name,
      email,
      password: hashedPassword,
    });
    await user.save();

    return res.status(200).json({
      message: "User registered successfully",
    });
  } catch (error) {
    return res.status(500).json({ error: "Internal server errror" });
  }
});

//GET ALL USER
router.get("/", async (req, res) => {
  try {
    //connectDB
    console.log("Databse is connecting");
    await connectDB();
    console.log("Database is connected");

    const allUsers = await User.find();
    if (!allUsers) {
      return res.status(400).json({ error: "No users found" });
    }

    return res.status(200).json({
      mesaage: "User fetched successfully",
      users: allUsers,
    });
    // get all users
    // return all users
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

// Update the user - update whole data - PUT
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { email, password, name } = req.body;
    if (!id || !email || !password || name) {
      return res.status(400).json({
        error: "id , email, password or name is missing",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log("Databse is connecting ");
    await connectDB();
    console.log("Databse is connected");

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, email, password: hashedPassword },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(400).json({
        error: "Error updating users ",
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

// Update the User details - partial update the data - PATCH
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        error: "Id is misisng",
      });
    }
    const updateFields = { ...req.body };

    if (!updateFields) {
      return res.status(400).json({
        error: "There is nothing to update ",
      });
    }

    if (updateFields.password) {
      updateFields.password = await bcrypt.hash(updateFields.password, 10);
    }

    console.log("Databse is connecting ");
    await connectDB();
    console.log("Databse is connected");

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { ...updateFields },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        erorr: "No user found ",
      });
    }
    return res.status(200).json({
      message: "user updated succesfully",
      updateFields,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

// Delete the user - DELETE
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: "Id is misisng" });
    }
    console.log("Databse is connecting ");
    await connectDB();
    console.log("Databse is connected");

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(400).json({
        error: "Error in deleteing the user",
      });
    }
    return res.status(200).json({
      message: "User deleted successfully",
      deletedUser,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

export default router;
