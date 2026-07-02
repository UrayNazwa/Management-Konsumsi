const db = require('../config/database');

class TransactionRepository {
  findAll() {
    return db.prepare('SELECT * FROM transactions ORDER BY date DESC').all();
  }

  findById(id) {
    return db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
  }

  create(data) {
    const { itemId, itemName, quantity, division, date, total } = data;
    const stmt = db.prepare('INSERT INTO transactions (itemId, itemName, quantity, division, date, total) VALUES (?, ?, ?, ?, ?, ?)');
    const result = stmt.run(itemId, itemName, quantity, division, date, total);
    return { id: result.lastInsertRowid, itemId, itemName, quantity, division, date, total };
  }

  update(id, data) {
    const { itemId, itemName, quantity, division, date, total } = data;
    const stmt = db.prepare('UPDATE transactions SET itemId = ?, itemName = ?, quantity = ?, division = ?, date = ?, total = ? WHERE id = ?');
    const result = stmt.run(itemId, itemName, quantity, division, date, total, id);
    return result.changes > 0 ? { id, itemId, itemName, quantity, division, date, total } : null;
  }

  delete(id) {
    const stmt = db.prepare('DELETE FROM transactions WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}

module.exports = new TransactionRepository();
