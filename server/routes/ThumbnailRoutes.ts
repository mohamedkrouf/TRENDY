import express from "express";
import { deleteThumbnail, generateThumbnail, recreateThumbnail } from "../controllers/ThumbnailController.js";
import protect from "../middlewares/auth.js";


const ThumbnailRouter = express.Router();

/* adding endpoints */
ThumbnailRouter.post('/generate', protect, generateThumbnail);
ThumbnailRouter.post('/recreate', protect, recreateThumbnail); 
ThumbnailRouter.delete('/delete/:id', protect, deleteThumbnail);

export default ThumbnailRouter;