import { sendEmail } from "../../common/services/email.service.js";
import RedisCommands from "../../common/services/redis.serveice.js";
import { SecurityService } from "../../common/services/security.service.js";
import { Token } from "../../common/services/token.service.js";
import { BadRequestException, ConflictException, NotFoundRequest, UnauthorizedRequest } from "../../common/utils/errors/exceptions.errors.js";
import { ROLE } from "../../config/env.config.js";
import AuthRepo from "../../db/repo/user.repo.js";
import type { confirmEmail, resetPassword, signInBody, SignUpBody } from "./auth.dto.js";
import crypto from 'node:crypto'

export default class AuthService {

    private AuthRepo = new AuthRepo();
    private encrypRepo = new SecurityService();
    private redis = new RedisCommands();
    private token = new Token();

    private async sendOtpVerification(email: string) {
        const otp = crypto.randomInt(100000, 1000000).toString()
        const hashedOtp = await this.encrypRepo.hash(otp);
        await this.redis.set({ key: `email verification ${email}`, value: `${hashedOtp}`, options: { EX: 300 } })
        await sendEmail({
            to: email,
            subject: 'account verification',
            html: `<h1>${otp}</h1>`
        })
    }
    private async sendOtpVerificationToResetPassword(email: string) {
        const requestKey = `otp_requests:reset:${email}`;
        const requests = await this.redis.incr(requestKey);
        if (requests === 1) {
            await this.redis.expire(requestKey, 3600);
        }
        if (requests > 3) {
            throw new UnauthorizedRequest(
                'Too many OTP requests',
                429,
                'too many requests'
            );
        }
        const otp = crypto.randomInt(100000, 1000000).toString();
        const hashedOtp = await this.encrypRepo.hash(otp);
        const otpKey = `reset_otp:${email}`;
        await this.redis.set({
            key: otpKey,
            value: hashedOtp,
            options: { EX: 300 }
        });
        await sendEmail({
            to: email,
            subject: 'Password reset verification',
            html: `<h1>${otp}</h1>`
        });
    }

    // * sign up
    async signUp(body: SignUpBody) {
        const { email } = body;
        const checkUser = await this.AuthRepo.findOne({ email });
        if (checkUser) throw new ConflictException('email already exists', 401, 'email already exists');
        await this.sendOtpVerification(email);
        return {
            message: 'OTP sent successfully',
            email
        };
    }
    // * confirm otp
    async confirmOtp(email: string, otp: string) {
        if (!otp) {
            throw new BadRequestException('OTP is required', 400, 'invalid_otp');
        }
        const hashedOtp = await this.redis.get(`email verification ${email}`);

        if (!hashedOtp) {
            throw new BadRequestException('OTP expired', 400, 'invalid_otp');
        }
        const isValid = await this.encrypRepo.verify(otp, hashedOtp)
        if (!isValid) {
            const attemptsKey = `otp_attempts:${email}`;
            const attempts = await this.redis.incr(attemptsKey);
            if (attempts === 1) {
                await this.redis.expire(attemptsKey, 300);
            }
            if (attempts >= 3) {
                await this.redis.del(attemptsKey);
                await this.redis.del(`email verification ${email}`)
                await this.sendOtpVerification(email)
                throw new BadRequestException('Maximum OTP attempts exceeded', 400, 'reached maximum otp')
            }
            throw new BadRequestException('invalid otp', 400, 'wrong_otp')
        }
        const verificationToken = crypto.randomBytes(36).toString('hex');
        await this.redis.set({
            key: `signup_verified:${email}`,
            value: `${verificationToken}`,
            options: { EX: 300 }
        })

        return {
            message: 'OTP verified successfully',
            verificationToken
        };
    }
    // * confirm sign up
    async confirmSignUp(body: SignUpBody & { verificationToken: string }) {
        const { firstName, lastName, email, password, age, gender, phoneNumber, verificationToken } = body
        const verifiedEmail = await this.redis.getDel(
            `signup_verified:${email}`
        );
        if (!verifiedEmail || verifiedEmail !== verificationToken) {
            throw new BadRequestException(
                'Email verification required',
                400,
                'email_not_verified'
            );
        }
        let encryptPhone;
        if (phoneNumber) encryptPhone = this.encrypRepo.encrypt(phoneNumber);
        const hashPassword = await this.encrypRepo.hash(password);
        const user = await this.AuthRepo.create({ firstName, lastName, email, password: hashPassword, age, gender, phoneNumber: encryptPhone })

        const payload = {
            id: user._id, email: user.email, role: user.role
        }

        const tokenConfig = ROLE[payload.role]
        const accessToken = this.token.generateToken({
            payload,
            secret: tokenConfig.Access_Encryption_Key,
            options: {
                expiresIn: tokenConfig.Access_Expires_In, jwtid: crypto.randomUUID()
            }
        })
        const refreshToken = this.token.generateToken({
            payload,
            secret: tokenConfig.Access_Encryption_Key,
            options: {
                expiresIn: tokenConfig.REFRESH_EXPIRE_Key, jwtid: crypto.randomUUID()
            }
        })
        return {
            message: 'user account has been created',
            accessToken,
            refreshToken,
        }
    }

    // * sign in
    async signIn(body: signInBody) {
        const { email, password } = body;
        const isBlocked = `block_list_${email}`
        const isPasswordBlocked = `password_${password}`
        if (await this.redis.get(isBlocked)) {
            throw new UnauthorizedRequest('cannot log in for five minutes', 400, 'account_suspension')
        }
        const user = await this.AuthRepo.findOne({ email }, '+password');
        if (!user) {
            const blockedKey = `block_email_${email}`
            const attempts = await this.redis.incr(blockedKey);
            if (attempts === 1) {
                await this.redis.expire(blockedKey, 300);
            }
            if (attempts >= 3) {
                await this.redis.del(blockedKey)
                await this.redis.set({
                    key: isBlocked, value: 'blocked', options: { EX: 300 }
                })
                throw new UnauthorizedRequest('cannot log in for five minutes', 400, 'account_suspension')
            }
            throw new UnauthorizedRequest('invalid email or password', 400, 'invalid email or password')
        }
        const verifyPassword = await this.encrypRepo.verify(password, user.password);
        if (!verifyPassword) {
            const attemptKey = `password_${password}`;
            const attempts = await this.redis.incr(attemptKey);
            if (attempts === 1) {
                await this.redis.expire(attemptKey, 300);
            }
            if (attempts >= 3) {
                await this.redis.del(attemptKey);
                await this.redis.set({
                    key: isPasswordBlocked, value: 'blocked', options: { EX: 300 }
                });
                throw new UnauthorizedRequest('cannot log in for five minutes', 400, 'account_suspension')
            }
            throw new UnauthorizedRequest('invalid email or password', 400, 'invalid email or password')
        }
        const payload = {
            id: user._id, email: user.email, role: user.role
        }
        const role = ROLE[user.role]
        const generateToken = this.token.generateToken(
            {
                payload,
                secret: role.REFRESH_Encryption_Key,
                options: {
                    expiresIn: role.Access_Expires_In, jwtid: crypto.randomUUID()
                }
            }
        )
        const refreshToken = this.token.generateToken(
            {
                payload,
                secret: role.Access_Encryption_Key,
                options: {
                    expiresIn: role.Access_Expires_In, jwtid: crypto.randomUUID()
                }
            }
        )
        await this.redis.set({
            key: 'generate token',
            value: generateToken,
            options: { EX: 3600 }
        });
        await this.redis.set({
            key: 'refresh token',
            value: refreshToken,
            options: { EX: 3600 }
        });
        const safeUser = {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            profilePicrture: user.profilePicrture,
            coverPictures: user.coverPictures,
        }
        return { safeUser, generateToken, refreshToken }
    }

    // * reset password via otp

    async forgetPassword(body: confirmEmail) {
        const { email } = body;
        const checkEmail = await this.AuthRepo.findOne({ email });
        if (!checkEmail) {
            throw new UnauthorizedRequest('invalid email', 400, 'invalid email')
        }
        await this.sendOtpVerificationToResetPassword(email);
        return { result: 'successfull', message: 'otp has been sent to your email' };
    }

    async resetPassword({ email, otp, newPassword }: resetPassword) {

        const otpKey = `reset_otp:${email}`;
        const blockedKey = `reset_blocked:${email}`;
        const attemptsKey = `otp_attempts_${email}`
        const isBlocked = await this.redis.get(blockedKey);
        if (isBlocked) throw new UnauthorizedRequest('otp has been expired', 400, 'invalid otp');
        const isStored = await this.redis.get(otpKey);
        if (!isStored) throw new UnauthorizedRequest('invalid otp', 400, 'invalid otp');
        const verifyOtp = await this.encrypRepo.verify(otp, isStored);
        if (!verifyOtp) {

            const attempts = await this.redis.incr(attemptsKey);
            if (attempts === 1) {
                await this.redis.expire(attemptsKey, 300)
            }
            if (attempts >= 3) {
                await this.redis.del(otpKey);
                await this.redis.del(attemptsKey);
                await this.redis.set({ key: blockedKey, value: 'blocked otp', options: { EX: 300 } });
                throw new UnauthorizedRequest('otp has been expired', 400, 'invalid otp');
            }
            throw new UnauthorizedRequest('invalid otp', 400, 'invalid otp')
        }
        const hashedPassword = await this.encrypRepo.hash(newPassword);
        await this.AuthRepo.updateOne({ email }, { password: hashedPassword });
        await this.redis.del(attemptsKey);
        await this.redis.del(otpKey);
        return { message: 'password has been reset' }
    }

}

