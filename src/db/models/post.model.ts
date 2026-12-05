import { postVisibility } from "../../common/types/enum.types.js";
import type { IPost } from "../../common/types/token.type.js";
import mongoose from "mongoose";


const postSchema = new mongoose.Schema<IPost>(
    {
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        description: {
            type: String,
            minlength: [1, 'Description cannot be empty'],
            maxlength: [100, 'Description must not exceed 100 characters']
        },
        images: {
            type: [String],
            default: []
        },
        likesCount: {
            type: Number,
            default: 0,
            min: 0
        },
        commentsCount: {
            type: Number,
            dafault: 0,
            min: 0
        },
        visibility: {
            type: String,
            enum: Object.values(postVisibility),
            default: postVisibility.public
        }
    },
    {
        timestamps: true,
    },
)

export const Post = mongoose.model<IPost>("Post", postSchema)