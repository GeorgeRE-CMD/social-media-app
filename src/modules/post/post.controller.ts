import { Router } from "express";
import { Types } from "mongoose";
import { PostService } from "./post.service.js";
import { tokenMiddleware, type AuthRequest } from "../../common/middleware/token.middleware.js";
import { TokenTypeEnum, type UpdatePostBody } from "../../common/types/enum.types.js";
import { BadRequestException, UnauthorizedRequest } from "../../common/utils/errors/exceptions.errors.js";
import { postParamsSchema, updatePostSchema } from "../../common/utils/security/validator.js";

const postRouter = Router();
const postrepo = new PostService();

postRouter.get('/get-posts', async (req, res) => {
    const result = await postrepo.getPosts();
    res.status(200).json({ message: 'post have been retreived successfully', data: result })
})
postRouter.get(
    '/get-postById',
    tokenMiddleware(TokenTypeEnum.Access),
    async (req, res) => {
        if (!req.user?.id) throw new UnauthorizedRequest('unauthenticated', 401, '');
        const result = await postrepo.getPostById(new Types.ObjectId(req.user.id));
        res.json(result);
    }
);

postRouter.patch(
    '/update-postById/:postId',
    tokenMiddleware(TokenTypeEnum.Access),
    async (req, res) => {
        if (!req.user?.id) throw new UnauthorizedRequest('unauthenticated', 401, '');

        const { postId } = postParamsSchema.parse(req.params);
        const parsed = updatePostSchema.parse(req.body);

        const data = Object.fromEntries(
            Object.entries(parsed).filter(([, value]) => value !== undefined)
        ) as UpdatePostBody;

        const result = await postrepo.updatePostById(
            new Types.ObjectId(postId),
            data,
            req.user.id
        );

        res.json(result);
    }
);
postRouter.delete('/delete-post/:postId', tokenMiddleware(TokenTypeEnum.Access), async (req, res) => {
    if (!req.user?.id) throw new UnauthorizedRequest('unauthenticated', 401, '');
    const { postId } = postParamsSchema.parse(req.params);
    if (!Types.ObjectId.isValid(postId)) {
        throw new BadRequestException('invalid post id', 400, '');
    }
    const result = await postrepo.deletePostById(new Types.ObjectId(req.user?.id), new Types.ObjectId(postId));
    res.status(200).json({ message: 'post has been deleted', data: result });
})

export default postRouter