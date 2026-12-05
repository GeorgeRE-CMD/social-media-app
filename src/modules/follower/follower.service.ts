import { isValidObjectId, Types } from 'mongoose';
import { FollowRepository } from '../../db/repo/follow.repo.js';
import { BadRequestException, ConflictException, NotFoundRequest } from '../../common/utils/errors/exceptions.errors.js';
import AuthRepo from '../../db/repo/user.repo.js';

export class FollowService {

    private followRepo = new FollowRepository();
    private userRepo = new AuthRepo();

    private toObjectId(id: string) {
        if (!isValidObjectId(id)) {
            throw new BadRequestException('Invalid user ID', 400, 'INVALID_ID');
        }
        return new Types.ObjectId(id);
    }

    // ---------- Privacy ----------

    async setPrivacy(userId: string, isPrivate: boolean) {
        const id = this.toObjectId(userId);

        await this.userRepo.updateOne({ _id: id }, { isPrivate });

        // Going public: accept everyone who was waiting
        if (!isPrivate) {
            await this.followRepo.updateMany(
                { following: id, status: 'pending' },
                { status: 'accepted' }
            );
        }

        return { isPrivate };
    }

    // ---------- Follow / Unfollow ----------

    async follow(followerId: string, followingId: string) {
        const followerObjectId = this.toObjectId(followerId);
        const followingObjectId = this.toObjectId(followingId);

        // Prevent self-following
        if (followerObjectId.equals(followingObjectId)) {
            throw new BadRequestException('You cannot follow yourself', 400, 'SELF_FOLLOW');
        }

        // Target must exist
        const targetUser = await this.userRepo.findOne({ _id: followingObjectId });
        if (!targetUser) {
            throw new NotFoundRequest('User not found', 404, 'USER_NOT_FOUND');
        }

        // Already following or already requested
        const existingFollow = await this.followRepo.findOne({
            follower: followerObjectId,
            following: followingObjectId
        });

        if (existingFollow) {
            throw new ConflictException(
                existingFollow.status === 'pending'
                    ? 'Follow request already sent'
                    : 'You are already following this user',
                409,
                'ALREADY_FOLLOWING'
            );
        }

        // Private account -> pending, public -> accepted
        const status = targetUser.isPrivate ? 'pending' : 'accepted';

        try {
            await this.followRepo.create({
                follower: followerObjectId,
                following: followingObjectId,
                status
            });
            return { status };
        } catch (error) {
            // Concurrent duplicate requests
            if (
                typeof error === 'object' &&
                error !== null &&
                'code' in error &&
                error.code === 11000
            ) {
                throw new ConflictException(
                    'You are already following this user',
                    409,
                    'ALREADY_FOLLOWING'
                );
            }
            throw error;
        }
    }

    async unfollow(followerId: string, followingId: string) {
        const followerObjectId = this.toObjectId(followerId);
        const followingObjectId = this.toObjectId(followingId);

        if (followerObjectId.equals(followingObjectId)) {
            throw new BadRequestException('You cannot unfollow yourself', 400, 'SELF_UNFOLLOW');
        }

        // Works for both accepted follows and pending requests
        const result = await this.followRepo.deleteOne({
            follower: followerObjectId,
            following: followingObjectId
        });

        if (result.deletedCount === 0) {
            throw new NotFoundRequest(
                'You are not following this user and have no pending request',
                404,
                'FOLLOW_NOT_FOUND'
            );
        }

        return { message: 'User unfollowed successfully' };
    }

    // ---------- Follow requests (private accounts) ----------

    async respondToRequest(ownerId: string, followerId: string, action: 'accept' | 'reject') {
        const filter = {
            follower: this.toObjectId(followerId),
            following: this.toObjectId(ownerId),
            status: 'pending'
        };

        if (action === 'accept') {
            const result = await this.followRepo.updateOne(filter, { status: 'accepted' });
            if (!result.matchedCount) {
                throw new NotFoundRequest('Follow request not found', 404, 'REQUEST_NOT_FOUND');
            }
            return { message: 'Request accepted' };
        }

        const result = await this.followRepo.deleteOne(filter);
        if (result.deletedCount === 0) {
            throw new NotFoundRequest('Follow request not found', 404, 'REQUEST_NOT_FOUND');
        }
        return { message: 'Request rejected' };
    }
}