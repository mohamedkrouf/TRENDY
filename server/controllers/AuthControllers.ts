import { Request, Response } from "express";
import bcrypt from "bcrypt";


import User from "../models/User.js";
/* controllers for user registration and authentication */
export const registerUser = async (req: Request, res: Response) => {
    try {
        const { username, email, password } = req.body;
        // Here you would typically add code to save the user to the database
        /* find user by email */
        const user = await User.findOne({ email });
        if (user){/* meaing email already exists */
            return res.status(400).json({ message: "User already exists" });
        }
        /* encrypt password */
        const salt = await bcrypt.genSalt(10);
    } catch (error) {
        res.status(500).json({ message: "Error registering user", error });
    }
};