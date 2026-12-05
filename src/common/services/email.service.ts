import type { SendMailOptions } from "nodemailer";
import { email } from "../../config/env.config.js";
import { transporter } from "../clients/email.client.js";
import type { ISendEmail } from "../types/token.type.js";
import { BadRequestException } from "../utils/errors/exceptions.errors.js";

export const sendEmail = async ({ to, subject, html, attachments }: SendMailOptions): Promise<boolean> => {
    if (!html && !attachments?.length) {
        throw new BadRequestException('message or attachemtns are required', 401, 'send email error');
    }
    try {
        await transporter.sendMail({
            to: `'no reply' ${email.user}`,
            subject,
            html,
            attachments
        })
        return true
    } catch (error) {
        console.log('email has not been sent', error)
        throw new BadRequestException('cannot send the email', 401, 'sendin email error')
    }
}



