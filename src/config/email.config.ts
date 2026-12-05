import { email } from "./env.config.js"
export const emailConfig = {
    service: 'gmail',
    auth: {
        user: email.user,
        pass: email.pass
    }
}