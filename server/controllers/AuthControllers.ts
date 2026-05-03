import { Request, Response } from "express";
import bcrypt from "bcrypt";


import User from "../models/User.js";
/* controllers for user registration and authentication */
export const registerUser = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;
        // Here you would typically add code to save the user to the database
        /* find user by email */
        const user = await User.findOne({ email });
        if (user){/* meaing email already exists */
            return res.status(400).json({ message: "User already exists" });
        }
        /* encrypt password */
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        /* create new user */
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
        });
        await newUser.save();
        /* setting user data in session */
        req.session.isLoggedIn = true;
        req.session.userId = newUser._id;

        res.status(201).json({ message: "Account created successfully" , user: {_id: newUser._id, name: newUser.name, email: newUser.email } });
    } catch (error : any) {
        console.error("Error registering user:", error);
        res.status(500).json({ message:  `Error registering user: ${error.message}` });
    }
};


/* controllers for user login */
export const loginUser = async (req: Request, res: Response) => {
    try {
        const {email, password} = req.body;
        /* find user by email */
        const user = await User.findOne({ email });
        if (!user){
            return res.status(400).json({ message: "Invalid credentials" });
        }

        /* check if password is correct */
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect){
            return res.status(400).json({ message: "Invalid credentials" });
        }
        /* user available & password correct */

        /* setting user data in session */
        req.session.isLoggedIn = true;
        req.session.userId = user._id;

        res.status(200).json({ message: "Login successful", user: { _id: user._id, name: user.name, email: user.email } });
    
        
    } catch (error: any) {
        console.error("Error logging in user:", error);
        res.status(500).json({ message: `Error logging in user: ${error.message}` });
    }
}

/* controllers for user logout */
export const logoutUser = (req: Request, res: Response) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Error logging out user:", err);
            return res.status(500).json({ message: "Error logging out user" });
        }
        res.status(200).json({ message: "Logout successful" });
    });
};


/* controllers for user verify */
export const verifyUser = async (req: Request, res: Response) => {
    try {
        const { userId } = req.session;
        /* added by me for the new start generating for free authentification problem see claude */
         if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        /* ends here */
        const user = await User.findById(userId).select("-password");/* -password to exclude it from the returned data */
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        res.status(200).json({ user });
    } catch (error: any) {
        console.error("Error verifying user:", error);
        res.status(500).json({ message: `Error verifying user: ${error.message}`});
    }   
}
