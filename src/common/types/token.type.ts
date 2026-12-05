import type { PrivateKey, PublicKey, Secret, SignOptions, VerifyOptions, JwtPayload, Jwt } from "jsonwebtoken";
import type { GenderEnum, postVisibility, providerEnum, RoleEnum, TokenTypeEnum } from "./enum.types.js";
import type { Document, Types } from "mongoose";
import type mongoose from "mongoose";

export interface IGenerateTokenPayload {
    payload: string | object | Buffer;
    secret: Secret | PrivateKey;
    options?: SignOptions;
}

export interface IVerifyToken {
    token: string;
    secret: Buffer | Secret | PublicKey;
    options?: VerifyOptions;
}

export type IVerifyTokenResponse = string | JwtPayload | Jwt

export interface IDecodeTokenPayload {
    token: string,
    tokenType: TokenTypeEnum
}
export interface ISignaturePayload {
    role: RoleEnum;
    tokenType: TokenTypeEnum
}

export interface ISendEmail {
    to: string;
    subject: string;
    message: string;
    attachments: string[]
}
export interface IUser extends Document {
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    password: string;
    gender?: GenderEnum | undefined;
    age: number
    phoneNumber?: string | undefined;
    role: RoleEnum;
    isEmailVerified: boolean;
    profilePicrture: string;
    coverPictures: string[];
    provider: providerEnum
    googleSub: string
    isPrivate: boolean,
}


export interface IPost {
    author: Types.ObjectId;
    description?: string;
    images: string[];
    likesCount: number;
    commentsCount: number;
    visibility: postVisibility;
}

export interface IAuthUser {
    id: string;
    email: string;
    role: RoleEnum;
}

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
                role: RoleEnum;
            };
        }
    }
}
export { };
