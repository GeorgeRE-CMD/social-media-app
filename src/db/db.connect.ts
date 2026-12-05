import mongoose from 'mongoose'
import { mongooseConfig } from '../config/env.config.js';

export const mongooseConnection = async (): Promise<void> => {
    try {
        await mongoose.connect(mongooseConfig.url);
        console.log('mongodb has been connected successfully')
    } catch (error) {
        console.log('error comes from mongodb file', error)
    }
}