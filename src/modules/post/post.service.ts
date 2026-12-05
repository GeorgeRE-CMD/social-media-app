import { isValidObjectId, Types } from "mongoose";
import { NotFoundRequest, UnauthorizedRequest } from "../../common/utils/errors/exceptions.errors.js";
import { PostRepo } from "../../db/repo/post.repo.js";
import type { IPost } from "../../common/types/token.type.js";
import type { UpdatePostBody } from "../../common/types/enum.types.js";

export class PostService {

    postRepo = new PostRepo()
    async getPosts() {
        const posts = await this.postRepo.find()
        return posts
    }

    async getPostById(id: Types.ObjectId) {
        if (!isValidObjectId(id)) throw new UnauthorizedRequest('invalid id format', 400, '');
        const post = await this.postRepo.findById(id);
        if (!post) throw new NotFoundRequest('post not found', 404, '');
        return post
    }

    async updatePostById(id: Types.ObjectId, data: UpdatePostBody, userId: string) {
        if (!isValidObjectId(id)) throw new UnauthorizedRequest('invalid id format', 400, '');
        const existingPost = await this.postRepo.findById(id);
        if (!existingPost) throw new NotFoundRequest('invalid id', 400, '');
        if (existingPost.author.toString() !== userId.toString()) {
            throw new UnauthorizedRequest('invalid id', 400, '')
        }
        const post = await this.postRepo.findByIdAndUpdate(id, data);
        if (!post) throw new NotFoundRequest('post not found', 404, '');
        return post
    }


    async deletePostById(id: Types.ObjectId, postId: Types.ObjectId) {
        if (!isValidObjectId(id)) throw new UnauthorizedRequest('invalid id format', 400, '');
        const post = await this.postRepo.findByIdAndDelete(id, postId);
        if (!post) throw new NotFoundRequest('post not found', 404, '');
        return post
    }
}