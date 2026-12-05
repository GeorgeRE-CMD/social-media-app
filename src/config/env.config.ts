import 'dotenv/config'
function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing environment variable: ${name}`);
    }
    return value;
}
export const cryptoEncryption = {
    keyLength: requireEnv("ENCRYPTION_LENGTH"),
    encryptionKey: requireEnv("ENCRYPTION_KEY"),
};
export const mongooseConfig = {
    url: requireEnv('MONGOOSE_URL')
}
export const ROLE = {
    user: {
        Access_Encryption_Key: requireEnv('User_Encryption_key'),
        Access_Expires_In: Number(requireEnv('User_Encryption_key_expire')),
        REFRESH_Encryption_Key: requireEnv('User_REFRESH_Encryption_key'),
        REFRESH_EXPIRE_Key: Number(requireEnv('User_REFRESH_Encryption_key'))

    },
    admin: {
        Access_Encryption_Key: requireEnv('Adimn_Encryption_key'),
        Access_Expires_In: Number(requireEnv('Adimn_Encryption_key_expire')),
        REFRESH_Encryption_Key: requireEnv('Adimn_REFRESH_Encryption_key'),
        REFRESH_EXPIRE_Key: Number(requireEnv('Adimn_Encryption_EXPIRE_key'))
    }
}
export const email = {
    user: requireEnv('EMAIL_USER'),
    pass: requireEnv('EMAIL_PASS')
}

export const redisConfig = {
    redisUrl: requireEnv('REDIS_URL')
}