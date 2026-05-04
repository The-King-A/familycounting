const db = require('../db');

async function login(username, password) {
    if (!username || !password) {
        const error = new Error('Username and password are required');
        error.status = 400;
        throw error;
    }

    const user = await db.findUser(username);
    
    if (!user) {
        const error = new Error('Invalid username or password');
        error.status = 401;
        throw error;
    }

    if (user.password !== password) {
        const error = new Error('Invalid username or password');
        error.status = 401;
        throw error;
    }

    return { userId: user.id };
}

async function register(username, password) {
    if (!username || !password) {
        const error = new Error('Username and password are required');
        error.status = 400;
        throw error;
    }

    const existingUser = await db.findUser(username);
    
    if (existingUser) {
        const error = new Error('Username already exists');
        error.status = 409;
        throw error;
    }

    const newUser = await db.createUser(username, password);
    
    return { userId: newUser.id };
}

module.exports = {
    login,
    register
};
