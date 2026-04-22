import express from "express";
import { deleteThumbnail, generateThumbnail } from "../controllers/ThumbnailController.js";


const ThumbnailRouter = express.Router();

/* adding endpoints */
ThumbnailRouter.post('/generate', generateThumbnail);
ThumbnailRouter.delete('/delete/:id', deleteThumbnail);

export default ThumbnailRouter;