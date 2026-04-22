const { models } = require("../db");

const recordTransaction = async (payload) => {
  const amount = Number(payload.amount);
  const flaggedForReview = amount <= 0;

  return models.Transaction.create({
    ...payload,
    amount,
    flaggedForReview,
    status: flaggedForReview ? "manual_review" : "recorded",
  });
};

const listTransactions = async () => {
  return models.Transaction.findAll({
    include: [
      {
        model: models.Invoice,
        as: "invoice",
        attributes: ["id", "invoiceNumber", "dealerId", "totalAmount", "issuedAt"],
      },
    ],
    order: [["transactionDate", "DESC"]],
  });
};

module.exports = {
  recordTransaction,
  listTransactions,
};
