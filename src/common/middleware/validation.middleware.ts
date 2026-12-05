import type { NextFunction, Request, Response } from "express"
import type { ZodType } from "zod"
import { BadRequestException } from "../utils/errors/exceptions.errors.js";



type RequestKeyType = keyof Request;
type schemaType = Partial<Record<RequestKeyType, ZodType>>;
type validationErrorType = {
    key: RequestKeyType[];
    issues: {
        path: PropertyKey[],
        message: string
    }
}
export const validationMiddleware = (schema: schemaType) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const reqKeys: RequestKeyType[] = ['body', 'headers', 'params', 'query'];
        const errors = [];
        for (const i of reqKeys) {
            if (schema[i]) {
                const result = schema[i].safeParse(req[i]);
                if (!result?.success) {
                    const issues = result.error?.issues?.map(err => ({
                        path: err.path,
                        message: err.message
                    }))
                    errors.push({ i, issues });
                } else {
                    req[i as 'body' | 'headers' | 'params' | 'query'] = result.data;
                }
            }
        }
        if (errors.length) throw new BadRequestException('validation failed', 400, 'invalid data')
        next()
    }
}