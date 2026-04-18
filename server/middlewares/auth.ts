import {Request, Response, NextFunction} from "express";
/* middleware to check if user is authenticated */
export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
    if (req.session && req.session.isLoggedIn) {
        next();
    } else {
        res.status(401).json({ message: "Unauthorized" });
    }
};