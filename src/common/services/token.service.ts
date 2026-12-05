import jwt, { type JwtPayload } from 'jsonwebtoken'
import { SignatureRoleAndType } from '../utils/token/token.utils.js';
import { BadRequestException } from '../utils/errors/exceptions.errors.js';
import { RoleEnum, TokenTypeEnum } from '../types/enum.types.js';
import { ROLE } from '../../config/env.config.js';
import type { IDecodeTokenPayload, IGenerateTokenPayload, ISignaturePayload, IUser, IVerifyToken, IVerifyTokenResponse } from '../types/token.type.js';
import UserRepo from '../../db/repo/user.repo.js';
import type { ObjectId } from 'mongoose';
import RedisCommand from './redis.serveice.js';
export type RoleType = keyof typeof ROLE;




export class Token {
    private userRepo = new UserRepo()
    private RedisService = new RedisCommand()
    generateToken = ({ payload, secret, options }: IGenerateTokenPayload): string => {
        return jwt.sign(payload, secret, options)
    }
    verifyData = ({ token, secret, options }: IVerifyToken): IVerifyTokenResponse => {
        return jwt.verify(token, secret, options)

    }

    // * decode
    decode = async ({ token, tokenType }: IDecodeTokenPayload) => {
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
        const signature = this.SignatureRoleAndType({ role, tokenType });
        const verifiedData = this.verifyData({ token: token, secret: signature });
        const _id = (verifiedData as IUser)?._id
        const isTokenBlackListed = this.RedisService.get(`bl_${tokenType}___${(verifiedData as JwtPayload).jti}`)
        const user = await this.userRepo.findById({ _id, projection: { password: -1 } })
        return { user, verifiedData }
    }

    SignatureRoleAndType = ({
        role,
        tokenType
    }: ISignaturePayload): string => {

        const roleSignatures = ROLE[role];

        switch (tokenType) {
            case TokenTypeEnum.Access:
                return roleSignatures.Access_Encryption_Key;

            case TokenTypeEnum.Refresh:
                return roleSignatures.REFRESH_Encryption_Key;

            default:
                throw new BadRequestException(
                    'Invalid token type',
                    400,
                    'invalid_token_type'
                );
        }
    };
}