import type { IFollow } from '../models/follower.model.js';
import { Follow } from '../models/follower.model.js';
import type { QueryFilter, UpdateQuery } from 'mongoose';


export class FollowRepository {

    private model = Follow;

    async findOne(filter: QueryFilter<IFollow>) {
        return this.model.findOne(filter);
    }

    async create(data: IFollow) {
        return this.model.create(data);
    }

    async deleteOne(filter: QueryFilter<IFollow>) {
        return this.model.deleteOne(filter);
    }

    async find(filter: QueryFilter<IFollow>) {
        return this.model.find(filter);
    }

    async exists(filter: QueryFilter<IFollow>) {
        return this.model.exists(filter);
    }

    async countDocuments(filter: QueryFilter<IFollow>) {
        return this.model.countDocuments(filter);
    }
    async updateOne(filter: QueryFilter<IFollow>, update: UpdateQuery<IFollow>) {
        return this.model.updateOne(filter, update);
    }

    async updateMany(filter: QueryFilter<IFollow>, update: UpdateQuery<IFollow>) {
        return this.model.updateMany(filter, update);
    }
}