import type { IPost } from "../../common/types/token.type.js";
import { Post } from "../models/post.model.js";
import BaseRepo from "./base.repo.js";


export class PostRepo extends BaseRepo<IPost> {
    constructor() {
        super(Post)
    }
}