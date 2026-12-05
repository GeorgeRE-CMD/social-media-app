import jwt, { type JwtPayload } from 'jsonwebtoken'
import type { IDecodeTokenPayload, IGenerateTokenPayload, ISignaturePayload, IVerifyToken, IVerifyTokenResponse } from '../../types/token.type.js'
import { BadRequestException } from '../errors/exceptions.errors.js'
import { ROLE } from '../../../config/env.config.js';
import { RoleEnum, TokenTypeEnum } from '../../types/enum.types.js';
export type RoleType = keyof typeof ROLE;



export const generateToken = ({ payload, secret, options }: IGenerateTokenPayload): string => {
    return jwt.sign(payload, secret, options)
}
export const verify = ({ token, secret, options }: IVerifyToken): IVerifyTokenResponse => {
    return jwt.verify(token, secret, options)

}

export const decode = ({ token, tokenType }: IDecodeTokenPayload) => {
    const data = jwt.decode(token);
    if (!data || typeof data === 'string') {
        throw new BadRequestException('Invalid token', 400, 'invalid_token');
    }
    const role = data.role;
    if (role !== RoleEnum.User && role !== RoleEnum.Admin) {
        throw new BadRequestException(
            'Invalid role',
            400,
            'invalid_role'
        );
    }
    const signature = SignatureRoleAndType({ role, tokenType });
    const verifiedData = jwt.verify(token, signature);
    return verifiedData
}

export const SignatureRoleAndType = ({ role, tokenType }: ISignaturePayload) => {
    const roleSingatures = ROLE[role];
    let signature: string
    switch (tokenType) {
        case TokenTypeEnum.Access:
            signature = roleSingatures.Access_Encryption_Key
            break;
        case TokenTypeEnum.Refresh:
            signature = roleSingatures.REFRESH_Encryption_Key
        default:
            throw new BadRequestException('Invalid token type', 400, 'invalid_token_type');
    }
    return signature
}