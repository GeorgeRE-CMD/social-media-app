import * as z from 'zod'
import { GenderEnum, postVisibility, RoleEnum } from '../../types/enum.types.js'
import type { IPost } from '../../types/token.type.js'

export const signUpValidator = {
    body: z.object({
        firstName: z.string().min(3).max(10),
        lastName: z.string().min(3).max(10),
        email: z.email(),
        password: z.string(),
        age: z.date(),
        gender: z.enum(GenderEnum).optional(),
        phoneNumber: z.string().optional()
    })
}

export const tokenPayloadSchema = z.strictObject({
    id: z.string(),
    email: z.email(),
    role: z.enum(RoleEnum)
})
export type ITokenPayload = z.infer<typeof tokenPayloadSchema>

// utils/security/validator.ts


const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "invalid id format");

export const postParamsSchema = z.strictObject({
    postId: objectIdSchema,
});

export const updatePostSchema = z.strictObject({
    description: z.string().min(1).optional(),
    images: z.array(z.string()).optional(),
    visibility: z.enum(postVisibility).optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "at least one field is required" }
);

export type UpdatePostBody = Partial<Pick<IPost, "description" | "images" | "visibility">>;