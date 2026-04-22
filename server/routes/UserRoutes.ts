import express from "express";
import { getThumbnailById, getUserThumbnails } from "../controllers/UserController.js";

const UserRouter = express.Router();
/* adding endpoints */
UserRouter.get('/thumbnails', getUserThumbnails);
UserRouter.get('/thumbnail/:id', getThumbnailById);
/* UserRouter.get('/thumbnail/:id', protect, getThumbnailById); originally for both */

export default UserRouter;