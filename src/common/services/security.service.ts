import crypto from 'node:crypto'
import { cryptoEncryption } from '../../config/env.config.js';
import bcrypt from "bcrypt";
export class SecurityService {
    encryptionKey = Buffer.from(cryptoEncryption.encryptionKey, 'hex')
    keyLength = parseInt(cryptoEncryption.keyLength)
    private readonly saltRounds = 10
    constructor() {

    }
    encrypt = (plainText: string): string => {
        const ivLength = crypto.randomBytes(this.keyLength);
        const cipher = crypto.createCipheriv('aes-256-cbc', this.encryptionKey, ivLength);
        let cipherText = cipher.update(plainText, 'utf-8', 'hex')
        cipherText += cipher.final('hex');
        return `${ivLength.toString('hex')}:${cipherText}`
    }

    decrypt = (encryptText: string): string => {
        const [iv, cipherText] = encryptText.split(':');
        if (!iv || !cipherText) throw new Error('Invalid encrypted format')
        const bufferdIv = Buffer.from(iv, 'hex');
        const decipher = crypto.createDecipheriv('aes-256-cbc', this.encryptionKey, bufferdIv);
        let plainText = decipher.update(cipherText, 'hex', 'utf-8');
        plainText += decipher.final('utf-8');
        return plainText
    }

    hash = (password: string): Promise<string> => {
        return bcrypt.hash(password, this.saltRounds);
    }

    verify = (password: string, hashedPassword: string): Promise<boolean> => {
        return bcrypt.compare(password, hashedPassword)
    }

}