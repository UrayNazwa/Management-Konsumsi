const transactionRepository = require('../repositories/transaction.repository');

class TransactionService {
  getAllTransactions() {
    return transactionRepository.findAll();
  }

  getTransactionById(id) {
    return transactionRepository.findById(id);
  }

  createTransaction(data) {
    return transactionRepository.create(data);
  }

  updateTransaction(id, data) {
    return transactionRepository.update(id, data);
  }

  deleteTransaction(id) {
    return transactionRepository.delete(id);
  }
}

module.exports = new TransactionService();
