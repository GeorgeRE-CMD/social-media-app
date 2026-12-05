import { Schema, model, Types } from 'mongoose';

export interface IFollow {
    follower: Types.ObjectId;
    following: Types.ObjectId;
    status: string

}
export enum statusEnum {
    pending = 'pending',
    accepted = 'accepted'
}
const followSchema = new Schema<IFollow>(
    {
        follower: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        following: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        status: {
            type: String,
            enum: statusEnum,
            default: 'accepted'
        },
    },
    {
        timestamps: true
    }
);

followSchema.index(
    { follower: 1, following: 1 },
    { unique: true }
);

export const Follow = model<IFollow>('Follow', followSchema);