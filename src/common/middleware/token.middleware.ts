import type { Request, Response, NextFunction } from "express";
import type { RoleEnum, TokenTypeEnum } from "../types/enum.types.js";
import { UnauthorizedRequest } from "../utils/errors/exceptions.errors.js";
import { decode } from "../utils/token/token.utils.js";
import { tokenPayloadSchema } from '../utils/security/validator.js';


export interface AuthRequest extends Request {
    user: {
        id: string;
        email: string;
        role: RoleEnum;
    };
}


export const tokenMiddleware = (tokenType: TokenTypeEnum) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const { authorization } = req.headers;

        if (!authorization) {
            throw new UnauthorizedRequest('missing authorization header', 401, '');
        }

        const [prefix, jwtToken, ...rest] = authorization.trim().split(/\s+/);

        if (prefix !== 'Bearer' || !jwtToken || rest.length > 0) {
            throw new UnauthorizedRequest('invalid authorization header', 401, '');
        }

        const verifyToken = decode({ token: jwtToken, tokenType });

        const result = tokenPayloadSchema.safeParse(verifyToken);

        if (!result.success) {
            throw new UnauthorizedRequest('Invalid token payload', 401, 'invalid_token');
        }

        req.user = result.data;

        next();
    };
};