import "dotenv/config";
import express, { Request, Response } from 'express';
import cors from "cors";
import connectDb from "./configs/db.js";
import session from "express-session";
import MongoStore from "connect-mongo";
import AuthRouter from "./routes/AuthRoutes.js";
import Thumbnail from "./models/Thumbnail.js";
import ThumbnailRouter from "./routes/ThumbnailRoutes.js";
import UserRouter from "./routes/UserRoutes.js";


declare module "express-session" {
    interface SessionData {
        isLoggedIn: boolean;
        userId: string
    }
}

await connectDb();

const app = express();


app.use(cors({/*Middleware Control which websites are allowed to talk to your API */
    origin: ['http://localhost:5173', 'http://localhost:3000','https://trendy-red.vercel.app'], /* we are adding the urls that are allowed to access the server */
    credentials: true /* this allows the server to accept cookies from the client */
}))
/* we will add another middleware */
app.use(session({
    secret: process.env.SESSION_SECRET as string, 
    resave: false,/* the goal of it is to prevent the session from being saved if it hasn't been modified */
    saveUninitialized: false, /* in other words, it prevents the creation of uninitialized sessions */
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 *7 /* this means that the cookie will expire after 7 days */
    },
    store: MongoStore.create({/* TO STORE THE DATA IN MONGODB */
        mongoUrl: process.env.MONGODB_URI as string, /* this is the url of the database where we will store the sessions */
        collectionName: "sessions" /* this is the name of the collection where we will store the sessions */
    })
}));

/* app.use(express.json()); *//*Middleware : Parsing : Convert raw request data into usable JSON  */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const port = process.env.PORT || 3000;

app.get('/', (req: Request, res: Response) => {
    res.send('Server is Live!');
});
/* adding the new routes after finishing the router implementation */
app.use("/api/auth", AuthRouter); /* mount the authentication routes */
app.use('/api/thumbnail',ThumbnailRouter); /* mount the thumbnail routes */
app.use("/api/user", UserRouter); /* mount the user routes */

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});