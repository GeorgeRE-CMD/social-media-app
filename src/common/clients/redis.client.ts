import { redisConnect } from "../../config/redis.config.js";

redisConnect.on('error', (error) => {
    console.log('error comes from redis.client.ts', error);
});

export const redisConnection = async (): Promise<void> => {
    if (!redisConnect.isOpen) {
        await redisConnect.connect();
    }

    console.log('redis is connected successfully');
};