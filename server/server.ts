import "dotenv/config";
import express, { Request, Response } from 'express';
import cors from "cors";
import connectDb from "./configs/db.js";
import session from "express-session";
import MongoStore from "connect-mongo";


declare module "express-session" {
    interface SessionData {
        isLoggedIn: boolean;
        userId: string
    }
}

await connectDb();

const app = express();

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'], /* we are adding the urls that are allowed to access the server */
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

app.use(express.json());

const port = process.env.PORT || 3000;

app.get('/', (req: Request, res: Response) => {
    res.send('Server is Live!');
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});