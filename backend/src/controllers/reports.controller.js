const prisma = require('../config/prisma');
const { generateFinancialSummary } = require('../services/ai.service');
const { getDateRange } = require('../utils/date.utils');

async function calculateReportData(userId, dateRange) {
  const whereOptions = {
    userId: userId,
  };

  const whereClause = getDateRange(dateRange);
  if (Object.keys(whereClause).length > 0) {
    whereOptions.date = whereClause;
  }

  let daysInPeriod;
  const now = new Date();
  const calculateDays = (end, start) => (end - start) / (1000 * 60 * 60 * 24);

  switch (dateRange) {
    case 'last7days':
      daysInPeriod = 7;
      break;
    case 'last30days':
      daysInPeriod = 30;
      break;
    case 'last90days':
      daysInPeriod = 90;
      break;
    case 'thisMonth':
      daysInPeriod = now.getDate();
      break;
    case 'lastMonth':
      daysInPeriod = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      break;
    case 'thisYear':
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      daysInPeriod = calculateDays(now, startOfYear);
      break;
    case 'lastYear':
      daysInPeriod = 365;
      break;
    default: // 'all'
      const firstTransaction = await prisma.transaction.findFirst({
        where: { userId: userId },
        orderBy: { date: 'asc' },
      });
      if (firstTransaction) {
        daysInPeriod = calculateDays(now, firstTransaction.date);
      } else {
        daysInPeriod = 1;
      }
      break;
  }

  try {
    // CALCULATE BALANCE and BREAKDOWN
    const [
      totalIncomeResult,
      totalExpenseResult,
      rawExpenseBreakdown,
      totalSavingContributionResult,
      totalSavingWithdrawalResult,
      totalSavingSpendResult,
    ] = await Promise.all([
      prisma.transaction.aggregate({
        where: {
          ...whereOptions,
          type: 'INCOME',
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.transaction.aggregate({
        where: {
          ...whereOptions,
          type: 'EXPENSE',
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.transaction.groupBy({
        by: ['categoryId'],
        where: {
          ...whereOptions,
          type: 'EXPENSE',
        },
        _sum: {
          amount: true,
        },
        orderBy: {
          _sum: { amount: 'desc' },
        },
      }),
      prisma.transaction.aggregate({
        where: {
          ...whereOptions,
          type: 'TRANSFER',
          amount: { lt: 0 }, // Contributions are negative
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.transaction.aggregate({
        where: {
          ...whereOptions,
          type: 'TRANSFER',
          amount: { gt: 0 }, // Withdrawals are positive
          linkedTransactionId: null, // Exclude TRANSFER transactions for SPEND action
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.transaction.aggregate({
        where: {
          ...whereOptions,
          type: 'TRANSFER',
          amount: { gt: 0 }, // Spend are positive
          linkedTransactionId: { not: null }, // Only TRANSFER transactions for SPEND action
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    // Handle potential null sums by defaulting to 0
    const totalIncome = totalIncomeResult._sum.amount || 0;
    const totalExpense = totalExpenseResult._sum.amount || 0;
    const netEarnSpend = totalIncome - totalExpense;

    const totalSavingContribution =
      Math.abs(totalSavingContributionResult._sum.amount) || 0;
    const totalSavingWithdrawal = totalSavingWithdrawalResult._sum.amount || 0;
    const totalSavingSpend = totalSavingSpendResult._sum.amount || 0;
    const netSavings =
      totalSavingContribution - (totalSavingWithdrawal + totalSavingSpend);

    // Get the category IDs from the groupBy result.
    const categoryIds = rawExpenseBreakdown.map((item) => item.categoryId);

    // Fetch the actual category records for those IDs.
    const categories = await prisma.category.findMany({
      where: {
        id: { in: categoryIds },
      },
    });

    // Create a quick lookup map for categories.
    const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));

    // Combine the groupBy results with the category names.
    const expenseBreakdown = rawExpenseBreakdown.map((item) => ({
      categoryId: item.categoryId,
      categoryName: categoryMap.get(item.categoryId) || 'Unknown',
      total: item._sum.amount || 0,
    }));

    return {
      netEarnSpend: netEarnSpend,
      totalIncome: totalIncome,
      totalExpense: totalExpense,
      expenseBreakdown: expenseBreakdown,
      netSavings: netSavings,
      totalSavingContribution: totalSavingContribution,
      totalSavingWithdrawal: totalSavingWithdrawal,
      totalSavingSpend: totalSavingSpend,
      startDate: whereOptions.date ? whereOptions.date.gte : null,
      endDate: whereOptions.date ? whereOptions.date.lt : null,
      daysInPeriod: daysInPeriod,
    };
  } catch (error) {
    console.error('Error calculating report data', error);
    throw new Error('Could not load your report. Please try again.');
  }
}

async function getSummaryReport(req, res) {
  const userId = req.user.id;
  const dateRange = req.query.dateRange;

  try {
    const reportData = await calculateReportData(userId, dateRange);
    res.status(200).json({
      message: 'Summary report fetched successfully.',
      ...reportData,
    });
  } catch (error) {
    console.error('Error fetching summary report', error);
    res.status(500).json({ message: error.message });
  }
}

async function getAiSummary(req, res) {
  const userId = req.user.id;
  const dateRange = req.query.dateRange;

  try {
    const reportData = await calculateReportData(userId, dateRange);
    if (reportData.totalIncome === 0 && reportData.totalExpense === 0) {
      return res.status(200).json({
        message:
          "There's no transaction data for this period, so no insights are available yet. Add some transactions to get started!",
      });
    }
    const summary = await generateFinancialSummary(reportData, dateRange);
    res.status(200).json({
      message: 'AI summary fetched successfully.',
      summary: summary,
    });
  } catch (error) {
    console.error('Error fetching AI summary', error);
    res.status(500).json({ message: error.message });
  }
}

module.exports = {
  getSummaryReport,
  getAiSummary,
};
