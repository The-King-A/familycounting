const db = require('../db');

async function getMonthlyStatistics(userId, month) {
    if (!userId || !month) {
        const error = new Error('userId and month are required');
        error.status = 400;
        throw error;
    }

    const records = await db.getRecordsByUserId(userId);
    
    const monthlyRecords = records.filter(record => {
        return record.date && record.date.startsWith(month);
    });

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryExpenses = {};

    for (const record of monthlyRecords) {
        if (record.type === 'income') {
            totalIncome += record.amount;
        } else if (record.type === 'expense') {
            totalExpense += record.amount;
            if (!categoryExpenses[record.category]) {
                categoryExpenses[record.category] = 0;
            }
            categoryExpenses[record.category] += record.amount;
        }
    }

    const categoryBreakdown = {};
    if (totalExpense > 0) {
        for (const category in categoryExpenses) {
            categoryBreakdown[category] = (categoryExpenses[category] / totalExpense) * 100;
        }
    }

    return {
        totalIncome,
        totalExpense,
        categoryBreakdown
    };
}

module.exports = {
    getMonthlyStatistics
};
