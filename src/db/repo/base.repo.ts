import { isValidObjectId, Model, Types, type ProjectionType, type QueryFilter, type QueryOptions, type UpdateQuery } from "mongoose";
export default class BaseRepo<T> {

    constructor(protected model: Model<T>) {
        this.model = model
    }
    create(data: Partial<T>) {
        return this.model.create(data)
    }


    findUsingFileter(filter: QueryFilter<T>, projection: ProjectionType<T>) {
        return this.model.find(filter, projection)
    }
    find() {
        return this.model.find()
    }

    findByIdAndUpdate(id: Types.ObjectId, update: UpdateQuery<T>, options: QueryOptions<T> = {}) {
        return this.model.findByIdAndUpdate(id, update, { new: true, runValidators: true, ...options });
    }
    findByIdAndDelete(id: Types.ObjectId, options: QueryOptions<T> = {}) {
        return this.model.findByIdAndDelete(id, options);
    }



    findOne(filter: QueryFilter<T>, select?: string) {
        const query = this.model.findOne(filter);
        if (select) {
            query.select(select);
        }
        return query;
    }
    findByIdAndProjection({ _id, projection }: { _id: Types.ObjectId, projection: ProjectionType<T> | null }) {
        if (!isValidObjectId(_id)) throw new Error('invalid object id format')
        return this.model.findById(_id, projection)
    }
    findById(id: Types.ObjectId) {
        if (!isValidObjectId(id)) throw new Error('invalid object id format')
        return this.model.findById(id)
    }
    updateOne(filter: QueryFilter<T>, update: UpdateQuery<T>) {
        return this.model.updateOne(filter, update)
    }
}