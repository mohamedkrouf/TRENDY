import { Request, Response } from "express";
import Thumbnail from "../models/Thumbnail.js";

export const GenerateThumbnail = async (req: Request, res: Response) => {
    try {
        /* get user id from session */
        const {userId} = req.session;
        /* fetch data from req body to generate thumbnail using ai */
        const {
            title,
            prompt: user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay
        } = req.body; 
        /* save the thumbnail data in db */
        const newThumbnail = await Thumbnail.create({
            userId,
            title,
            prompt_user : user_prompt,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            isGenerating: true,
        });
        /* generate the thumb using ai by adding the above data into the prompt */
        /* using gemini 3 pro model !!! for now */
        
    } catch (error) {
        
    }
}