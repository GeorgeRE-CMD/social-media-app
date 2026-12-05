import express from 'express'
import { redisConnection } from './common/clients/redis.client.js'
import { mongooseConnection } from './db/db.connect.js'
import authRoter from './modules/auth/auth.controller.js'
import helmet from 'helmet'
import postRouter from './modules/post/post.controller.js'
import followRouter from './modules/follower/follower.controller.js'

const app: express.Application = express()
const port = 3000
function globalMiddlewate(app: express.Application) {
    app.use(helmet)
    app.use(express.json());
    app.use((req, res) => {
        res.status(404).json({ message: 'page not found' })
    })
}
function initializeController(app: express.Application) {
    app.use('/auth', authRoter);
    app.use('/post', postRouter);
    app.use('/f', followRouter)
    
}
globalMiddlewate(app);
initializeController(app);
mongooseConnection();
redisConnection();
app.listen(port, () => {
    console.log('server is listening on port 3000')
})