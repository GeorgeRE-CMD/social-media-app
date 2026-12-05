import type { GenderEnum } from "../../common/types/enum.types.js"

export type SignUpBody = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    age: number;
    gender?: GenderEnum | undefined;
    phoneNumber?: string | undefined
}

export type signInBody = {
    email: string;
    password: string
}

export type confirmEmail = {
    email: string
}

export type resetPassword = {
    email: string;
    otp: string;
    newPassword: string
}