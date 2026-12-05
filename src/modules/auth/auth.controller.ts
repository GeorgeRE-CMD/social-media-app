import { Router } from "express";
import AuthService from "./auth.service.js";
const authRoter = Router();
const authRepo = new AuthService();

authRoter.post('/signUp', async (req, res) => {
    const { email } = req.body
    await authRepo.signUp(email)
    res.status(200).json({ message: 'otp has been send successfully', email })
})

authRoter.post('/confirmOtp', async (req, res) => {
    const { email, otp } = req.body;
    await authRepo.confirmOtp(email, otp);
    res.status(201).json({ message: 'OTP verified successfully' })
})

authRoter.post('/confirmSignUp', async (req, res) => {
    const { firstName, lastName, email, password, age, gender, phoneNumber, verificationToken } = req.body
    await authRepo.confirmSignUp({ firstName, lastName, email, password, age, gender, phoneNumber, verificationToken })
    res.status(201).json({ message: 'user account has been created' })
})

authRoter.post('/sign-in', async (req, res) => {
    const { email, password } = req.body
    const logIn = await authRepo.signIn({ email, password });
    res.status(200).json({ message: 'user logged in successfully', data: logIn });
})

authRoter.post('/forgot-password/otp', async (req, res) => {
    const { email } = req.body;
    const otp = await authRepo.forgetPassword(email);
    res.status(200).json({ message: 'otp has been sent to your gmail' })
})
authRoter.post('/reset-password', async (req, res) => {
    const { email, otp, newPassword } = req.body;
    const result = await authRepo.resetPassword({ email, otp, newPassword });
    res.status(201).json({ success: true, message: 'password has changed' })
})
export default authRoter