import type { RedisArgument, SetOptions } from "redis";
import { redisConnect } from "../../config/redis.config.js";



export default class RedisCommands {
    get(key: RedisArgument) {
        return redisConnect.get(key)
    }
    set({ key, value, options = {} }: { key: RedisArgument, value: string, options?: SetOptions }) {
        return redisConnect.set(key, value, options)
    }
    expire(key: RedisArgument, expiresIn: number) {
        return redisConnect.expire(key, expiresIn)
    }
    ttl(key: RedisArgument) {
        return redisConnect.ttl(key)
    }
    del(key: RedisArgument) {
        return redisConnect.del(key)
    }
    incr(times: RedisArgument) {
        return redisConnect.incr(times)
    }
    calculateTtl(expiration: number) {
        const currentTime = Math.floor(Date.now() / 1000)
        return expiration - currentTime
    }
    async getDel(key: RedisArgument) {
        return await redisConnect.getDel(key);
    }
}


