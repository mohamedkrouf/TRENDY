import { Request, Response } from "express";
import Thumbnail from "../models/Thumbnail.js";

/* controllers to get all user thumbnails */

export const getUserThumbnails = async (req: Request, res: Response) => {
    try {
        const {userId} = req.session; /* get the user id from session */
        const thumbnail = await Thumbnail.find({userId}).sort({createdAt: -1}); /* find all thumbnails of the user and sort them by createdAt in descending order */
        res.json({thumbnail}); /* send the thumbnails as response */
        
    } catch (error: any) {
        console.error("Error getting user thumbnails:", error);
        res.status(500).json({ message: error.message });
    }
}

/* controllers to get a specific user thumbnail (single thumbnail) */
export const getThumbnailById = async (req: Request, res: Response) => {
    try {
        const {userId} = req.session; /* get the user id from session */
        const {id} = req.params; /* get the thumbnail id from request parameters */
        const thumbnail = await Thumbnail.findOne({ _id: id, userId }); /* find the specific thumbnail of the user */
        if (!thumbnail) {
            return res.status(404).json({ message: "Thumbnail not found" });
        }/* if not exitsting in_t */
        res.json({thumbnail}); /* send the thumbnail as response */
    } catch (error: any) {
        console.error("Error getting user thumbnail:", error);
        res.status(500).json({ message: error.message });
    }
}