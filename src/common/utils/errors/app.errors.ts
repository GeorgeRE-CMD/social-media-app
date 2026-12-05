export class HttpError extends Error {
    constructor(
        message: string,
        public readonly statusCode: number,
        public readonly errorCode: number,
        public readonly code: string) {
        super(message);
        Object.setPrototypeOf(this, HttpError.prototype);
        this.name = 'HttpError'
    }
}
