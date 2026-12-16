import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import config from "../helpers/config.js";

// REGISTER CONTROLLER
const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Check if user already exists
    const checkExistingUser = await User.findOne({
      $or: [{ username }, { email: email.trim().toLowerCase() }],
    });

    if (checkExistingUser) {
      return res.status(400).json({
        message: "User with this username or email already exists",
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "User created successfully",
      data: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

// LOGIN CONTROLLER
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        message: "Provide login  credentials",
      });
    }

    // Find user
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!existingUser) {
      return res.status(401).json({
        message: "Invalid login credentials",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      existingUser.password,
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid login credentials ",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        user_id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role,
      },
      config.JWT_SECRET_KEY,
      { expiresIn: "1d" },
    );

    return res
      .cookie("token", token, {
        httpOnly: true,
        secure: config.NODE_ENV === "production",
        path: "/",
        maxAge: 24 * 60 * 60 * 1000, // 1 day
      })
      .status(200)
      .json({
        message: "Login successful",
        user: {
          id: existingUser._id,
          username: existingUser.username,
          email: existingUser.email,
          role: existingUser.role,
        },
      });
  } catch (error) {
    console.error("Login error", error.message);
    return res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

// EXPORT CONTROLLERS
export { registerUser, loginUser };

// import bcrypt from "bcryptjs";

// import jwt from "jsonwebtoken";

// import User from "../models/user.model.js";

// //Registrater controller

// const registerUser = async (req, res) => {
//   try {
//     const { username, email, password } = req.body;
//     const checkExistingUser = await user.findOne({
//       $or: [{ username }, { email }],
//     });
//     if (checkExistingUser) {
//       return res.status(400).json({
//         message: "User with this username or email already exists",
//       });
//     } else {
//       const salt = await bcrypt.genSalt(10);
//       const hashedPassword = await bcrypt.hash(password, salt);

//       const user = await User.create({
//         username: username,
//         email: email,
//         password: hashedPassword,
//       });
//       res.status(201).json({
//         message: "User created successfully",
//         data: user,
//       });
//     }
//   } catch (error) {
//     res.status(500).json({
//       message: "Something went wrong, please try again",
//     });
//   }
// };

// export { registerUser };
