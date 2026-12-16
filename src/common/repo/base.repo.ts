import { Model, UpdateQuery, FilterQuery } from 'mongoose';

export abstract class BaseRepo<T> {
  protected constructor(protected readonly model: Model<T>) {}
  create(data: Partial<T>) {
    return this.model.create(data);
  }
  findOne(filter: FilterQuery<T>) {
    return this.model.findOne(filter);
  }
  findById(id: string) {
    return this.model.findById(id);
  }
  findAll(filter: FilterQuery<T> = {}) {
    return this.model.find(filter);
  }
  findOneAndUpdate(filter: FilterQuery<T>, update: UpdateQuery<T>) {
    return this.model.findOneAndUpdate(filter, update, {
      new: true,
      runValidators: true,
    });
  }
}
