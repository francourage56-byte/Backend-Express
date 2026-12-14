import bcrypt from "bcryptjs";

import jwt from "jsonwebtoken";

import user from "../models/user.model.js";

//Registrater controller

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const checkExistingUser = await user.findOne({
      $or: [{ username }, { email }],
    });
    if (checkExistingUser) {
      return res.status(400).json({
        message: "User with this username or email already exists",
      });
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await Usercreate({
        username: username,
        email: email,
        password: hashedPassword,
      });
      res.status(201).json({
        message: "User created successfully",
        data: user,
      });
    }
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

export { registerUser };
