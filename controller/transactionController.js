const asyncHandler = require("../services/asyncHandler");
const transactionService = require("../services/transactionService");

const recordTransaction = asyncHandler(async (req, res) => {
  const transaction = await transactionService.recordTransaction(req.body);
  return res.status(201).json({
    success: true,
    message: transaction.flaggedForReview
      ? "Transaction recorded and flagged for manual review"
      : "Transaction recorded successfully",
    data: transaction,
  });
});

const listTransactions = asyncHandler(async (_req, res) => {
  const transactions = await transactionService.listTransactions();
  return res.status(200).json({
    success: true,
    data: transactions,
  });
});

module.exports = {
  recordTransaction,
  listTransactions,
};
