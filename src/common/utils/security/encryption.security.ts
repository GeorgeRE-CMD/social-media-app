import crypto from 'node:crypto'
import { cryptoEncryption } from '../../../config/env.config.js'
import bcrypt from 'bcrypt'

const encryptionKey = Buffer.from(cryptoEncryption.encryptionKey, 'hex')
const keyLength = parseInt(cryptoEncryption.keyLength)

export const encrypt = (plainText: string): string => {
    const ivLength = crypto.randomBytes(keyLength);
    const cipher = crypto.createCipheriv('aes-256-cbc', encryptionKey, ivLength);
    let cipherText = cipher.update(plainText, 'utf-8', 'hex')
    cipherText += cipher.final('hex');
    return `${ivLength.toString('hex')}:${cipherText}`
}

export const decrypt = (encryptText: string): string => {
    const [ivLength, cipherText] = encryptText.split(':');
    if (!ivLength || !cipherText) throw new Error('Invalid encrypted format')
    const bufferdIv = Buffer.from(ivLength, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', encryptionKey, bufferdIv);
    let plainText = decipher.update(cipherText, 'hex', 'utf-8');
    plainText += decipher.final('utf-8');
    return plainText
}