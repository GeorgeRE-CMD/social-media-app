import { Router } from 'express';
import type { Request as ExpressRequest, Response as ExpressResponse } from 'express';
import { TokenTypeEnum } from '../../common/types/enum.types.js';
import { tokenMiddleware } from '../../common/middleware/token.middleware.js';

import { FollowService } from './follower.service.js';
import { Types } from 'mongoose';
import { BadRequestException, UnauthorizedRequest } from '../../common/utils/errors/exceptions.errors.js';

const followRouter = Router();
const followController = new FollowService();

// ---------- Follow ----------
followRouter.post(
    '/:userId/follow',
    tokenMiddleware(TokenTypeEnum.Access),
    async (req: ExpressRequest<{ userId: string }>, res: ExpressResponse) => {
        if (!req.user?.id) throw new UnauthorizedRequest('Not authenticated', 401, '');

        const { userId } = req.params;
        if (!Types.ObjectId.isValid(userId)) throw new BadRequestException('Invalid user id', 400, '');

        const result = await followController.follow(req.user.id, userId);

        res.status(201).json({
            message: result.status === 'pending' ? 'Follow request sent' : 'You are now following',
            data: result
        });
    }
);

// ---------- Unfollow (also cancels a pending request) ----------
followRouter.delete(
    '/:userId/unfollow',
    tokenMiddleware(TokenTypeEnum.Access),
    async (req: ExpressRequest<{ userId: string }>, res: ExpressResponse) => {
        if (!req.user?.id) throw new UnauthorizedRequest('Not authenticated', 401, '');

        const { userId } = req.params;
        if (!Types.ObjectId.isValid(userId)) throw new BadRequestException('Invalid user id', 400, '');

        const result = await followController.unfollow(req.user.id, userId);

        res.status(200).json({
            message: result.message
        });
    }
);

// ---------- Privacy toggle ----------
followRouter.patch(
    '/me/privacy',
    tokenMiddleware(TokenTypeEnum.Access),
    async (req: ExpressRequest, res: ExpressResponse) => {
        if (!req.user?.id) throw new UnauthorizedRequest('Not authenticated', 401, '');

        const { isPrivate } = req.body;
        if (typeof isPrivate !== 'boolean') {
            throw new BadRequestException('isPrivate must be a boolean', 400, '');
        }

        const result = await followController.setPrivacy(req.user.id, isPrivate);

        res.status(200).json({
            message: isPrivate ? 'Account is now private' : 'Account is now public',
            data: result
        });
    }
);

// ---------- Accept a follow request ----------
followRouter.post(
    '/me/requests/:userId/accept',
    tokenMiddleware(TokenTypeEnum.Access),
    async (req: ExpressRequest<{ userId: string }>, res: ExpressResponse) => {
        if (!req.user?.id) throw new UnauthorizedRequest('Not authenticated', 401, '');

        const { userId } = req.params;
        if (!Types.ObjectId.isValid(userId)) throw new BadRequestException('Invalid user id', 400, '');

        const result = await followController.respondToRequest(req.user.id, userId, 'accept');

        res.status(200).json(result);
    }
);

// ---------- Reject a follow request ----------
followRouter.delete(
    '/me/requests/:userId',
    tokenMiddleware(TokenTypeEnum.Access),
    async (req: ExpressRequest<{ userId: string }>, res: ExpressResponse) => {
        if (!req.user?.id) throw new UnauthorizedRequest('Not authenticated', 401, '');

        const { userId } = req.params;
        if (!Types.ObjectId.isValid(userId)) throw new BadRequestException('Invalid user id', 400, '');

        const result = await followController.respondToRequest(req.user.id, userId, 'reject');

        res.status(200).json(result);
    }
);

export default followRouter;