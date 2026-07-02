const db = require('../config/database');

class ItemRepository {
  findAll() {
    return db.prepare('SELECT * FROM items').all();
  }

  findById(id) {
    return db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  }

  create(data) {
    const { name, category, unit, price, stock } = data;
    const stmt = db.prepare('INSERT INTO items (name, category, unit, price, stock) VALUES (?, ?, ?, ?, ?)');
    const result = stmt.run(name, category, unit, price, stock);
    return { id: result.lastInsertRowid, name, category, unit, price, stock };
  }

  update(id, data) {
    const { name, category, unit, price, stock } = data;
    const stmt = db.prepare('UPDATE items SET name = ?, category = ?, unit = ?, price = ?, stock = ? WHERE id = ?');
    const result = stmt.run(name, category, unit, price, stock, id);
    return result.changes > 0 ? { id, name, category, unit, price, stock } : null;
  }

  delete(id) {
    const stmt = db.prepare('DELETE FROM items WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}

module.exports = new ItemRepository();
