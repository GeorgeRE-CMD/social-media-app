import type { IUser } from "../../common/types/token.type.js";
import { User } from "../models/user.model.js";
import BaseRepo from "./base.repo.js";

export default class AuthRepo extends BaseRepo<IUser> {
    constructor() {
        super(User)
    }
}