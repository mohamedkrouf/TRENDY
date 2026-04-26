import express from "express";
import { getThumbnailById, getUserThumbnails } from "../controllers/UserController.js";
import protect from "../middlewares/auth.js";

const UserRouter = express.Router();
/* adding endpoints */
UserRouter.get('/thumbnails', protect, getUserThumbnails);
UserRouter.get('/thumbnail/:id', protect, getThumbnailById);
/* UserRouter.get('/thumbnail/:id', protect, getThumbnailById); originally for both */

export default UserRouter;