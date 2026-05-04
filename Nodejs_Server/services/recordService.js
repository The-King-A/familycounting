const db = require('../db');

async function createRecord(recordData) {
    const { userId, type, category, amount, date } = recordData;

    if (!userId || !type || !category || amount === undefined || !date) {
        const error = new Error('userId, type, category, amount, and date are required');
        error.status = 400;
        throw error;
    }

    if (type !== 'income' && type !== 'expense') {
        const error = new Error('type must be "income" or "expense"');
        error.status = 400;
        throw error;
    }

    if (typeof amount !== 'number' || amount <= 0) {
        const error = new Error('amount must be a positive number');
        error.status = 400;
        throw error;
    }

    const recordId = 'record_' + Date.now();
    const record = {
        id: recordId,
        userId,
        type,
        category,
        amount,
        date,
        remark: recordData.remark || ''
    };

    await db.addRecord(record);

    return { id: recordId };
}

async function getRecords(userId) {
    if (!userId) {
        const error = new Error('userId is required');
        error.status = 400;
        throw error;
    }

    const records = await db.getRecordsByUserId(userId);
    return records;
}

async function deleteRecord(recordId) {
    if (!recordId) {
        const error = new Error('recordId is required');
        error.status = 400;
        throw error;
    }

    const deleted = await db.deleteRecord(recordId);
    
    if (!deleted) {
        const error = new Error('Record not found');
        error.status = 404;
        throw error;
    }

    return { message: 'Record deleted successfully' };
}

module.exports = {
    createRecord,
    getRecords,
    deleteRecord
};
