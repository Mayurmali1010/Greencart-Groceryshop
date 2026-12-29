const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {successResponse,errorResponse} = require("../utils/response");

const Register = async (req, res) => {
  try {
    const { username, email, password, mobileno } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return errorResponse(
        res,
        "All fields are required",
        400
      );
    }

    // Check user already exists
    const userExist = await User.findOne({
      $or: [
        { email },
        { userName: username }
      ]
    });

    if (userExist) {
      if (userExist.email === email) {
        return errorResponse(
          res,
          "Email already exists",
          400
        );
      }

      if (userExist.userName === username) {
        return errorResponse(
          res,
          "Username already exists",
          400
        );
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      userName: username,
      email,
      password: hashedPassword,
      mobileNo: mobileno
    });

    // Success response
    return successResponse(
      res,
      "User registered successfully",
      {
        id: user._id,
        userName: user.userName,
        email: user.email,
        mobileNo: user.mobileNo
      },
      201
    );

  } catch (error) {
    return errorResponse(
      res,
      error.message,
      500
    );
  }
};

const Login = async (req, res) => {
  try {
    const { login, password } = req.body;

    // Validation
    if (!login || !password) {
      return errorResponse(
        res,
        "Login and password are required",
        400
      );
    }

    // Find user by username OR email
    const user = await User.findOne({
      $or: [
        { userName: login.trim() },
        { email: login.trim() }
      ]
    }).select("+password");

    // Check user exists
    if (!user) {
      return errorResponse(
        res,
        "User not found",
        404
      );
    }

    // Check password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return errorResponse(
        res,
        "Invalid password",
        401
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user._id,
        username : user.userName,
        email : user.email,
        role:  user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Success response
    return successResponse(
      res,
      "Login successfully",
      {
        token,
        user: {
          id: user._id,
          userName: user.userName,
          email: user.email,
        }
      },
      200
    );

  } catch (error) {
    return errorResponse(
      res,
      error.message,
      500
    );
  }
};

module.exports = {
  Register,
  Login,
};
