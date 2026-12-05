import { HttpError } from "./app.errors.js";

export class BadRequestException extends HttpError {
    constructor(message: string, errorCode: number, code: string) {
        super(message, 400, errorCode, code)
    }
}
export class ConflictException extends HttpError {
    constructor(message: string, errorCode: number, code: string) {
        super(message, 409, errorCode, code)
    }
}
export class NotFoundRequest extends HttpError {
    constructor(message: string, errorCode: number, code: string) {
        super(message, 404, errorCode, code)
    }
}

export class UnauthorizedRequest extends HttpError {
    constructor(message: string, errorCode: number, code: string) {
        super(message, 401, errorCode, code)
    }
}

export class TooManyRequests extends HttpError {
    constructor(message: string, errorCode: number, code: string) {
        super(message, 429, errorCode, code)
    }
}