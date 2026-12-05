import { createClient } from "redis";
import { redisConfig } from "./env.config.js";

export const redis = {
    url : redisConfig.redisUrl
}
export const redisConnect = createClient(redis)