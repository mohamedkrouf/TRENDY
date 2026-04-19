import mongoose from "mongoose";
/* using the user interface we can create the user schema and that will not be done unless importing the mongoose package */

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const userSchema = new mongoose.Schema<IUser>({
    name: { type: String, required: true, trim : true },
    email: { type: String, required: true, unique: true, trim : true, lowercase: true },
    password: { type: String, required: true, trim : true },
}, { timestamps: true });

/* now using the user schema to create the user model */    

const User = mongoose.models.User || mongoose.model<IUser>("User", userSchema);
export default User;