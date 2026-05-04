const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

async function initializeDataFile() {
    try {
        await fs.access(DATA_FILE);
    } catch (error) {
        const emptyData = { users: [], records: [] };
        await fs.writeFile(DATA_FILE, JSON.stringify(emptyData, null, 2));
    }
}

async function readData() {
    try {
        const content = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(content);
    } catch (error) {
        return { users: [], records: [] };
    }
}

async function writeData(data) {
    const tempFile = DATA_FILE + '.tmp';
    await fs.writeFile(tempFile, JSON.stringify(data, null, 2));
    await fs.rename(tempFile, DATA_FILE);
}

async function findUser(username) {
    const data = await readData();
    return data.users.find(user => user.username === username) || null;
}

async function createUser(username, password) {
    const data = await readData();
    const userId = 'user_' + Date.now();
    const newUser = { id: userId, username, password };
    data.users.push(newUser);
    await writeData(data);
    return newUser;
}

async function getRecordsByUserId(userId) {
    const data = await readData();
    return data.records.filter(record => record.userId === userId);
}

async function addRecord(record) {
    const data = await readData();
    data.records.push(record);
    await writeData(data);
}

async function deleteRecord(recordId) {
    const data = await readData();
    const initialLength = data.records.length;
    data.records = data.records.filter(record => record.id !== recordId);
    if (data.records.length === initialLength) {
        return false;
    }
    await writeData(data);
    return true;
}

module.exports = {
    initializeDataFile,
    readData,
    writeData,
    findUser,
    createUser,
    getRecordsByUserId,
    addRecord,
    deleteRecord
};
