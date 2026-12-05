import type { IPost } from "./token.type.js";

export enum GenderEnum {
    Male = 'male',
    Female = 'female'
}

export enum RoleEnum {
    User = 'user',
    Admin = 'admin'
}
export enum TokenTypeEnum {
    Access = 'access',
    Refresh = 'refresh'
}
export enum Gender {
    Male = 'male',
    Female = 'female'
}
export enum providerEnum {
    System = 'system',
    Google = 'google'
}
export enum FileExtensionEnum {
    Image = 'png',
    video = 'mp4',
    Application = 'xixas'
}

export enum postVisibility {
    private = 'private',
    public = 'public'
}

export type UpdatePostBody = Partial<
Pick<IPost, 'description' | 'images' | 'visibility'>
>;