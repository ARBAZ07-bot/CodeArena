const { createClient } = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: process.env.REDIS_HOST || 'wealthy-sense-pristine-10981.db.redis.io',
        port: Number(process.env.REDIS_PORT) || 10388
    }
});

redisClient.on('error', (err) => console.log('Redis Client Error:', err.message));

module.exports = redisClient;
