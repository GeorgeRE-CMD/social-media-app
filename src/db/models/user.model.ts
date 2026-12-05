
import { GenderEnum, RoleEnum } from "../../common/types/enum.types.js";
import type { IUser } from "../../common/types/token.type.js";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema<IUser>(
    {
        firstName: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            minLength: [3, 'first name must be at least 3 characters'],
            maxLength: [10, 'first name must not be more than 10 characters']
        },
        lastName: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            minLength: [3, 'last name must be at least 3 characters'],
            maxLength: [10, 'last name must not be more than 10 characters']
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            unique: true
        },
        password: {
            type: String,
            required: [true, 'password is required'],
            select: false
        },
        gender: {
            type: String,
            enum: Object.values(GenderEnum),
            default: GenderEnum.Male
        },
        age: {
            type: Number,
            min: [18, 'age must be at least 18'],
            max: [100, 'age cannot exceed 100']
        },
        profilePicrture: {
            type: String
        },
        phoneNumber: {
            type: String
        },
        coverPictures: { type: [String] },
        role: {
            type: String,
            enum: Object.values(RoleEnum),
            default: RoleEnum.User
        },
        isEmailVerified: {
            type: Boolean,
            default: false
        },
        isPrivate: { type: Boolean, default: false },
    },
    {
        virtuals: {
            fullName: {
                get(this: IUser): string {
                    return `${this.firstName} ${this.lastName}`
                }
            }
        },
        toObject: { virtuals: true },
        toJSON: { virtuals: true }
    }
);

export const User = mongoose.model<IUser>('User', userSchema);
