const db = require('../config/database');

class CategoryRepository {
  findAll() {
    return db.prepare('SELECT * FROM categories').all();
  }

  findById(id) {
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  }

  create(data) {
    const { name, description } = data;
    const stmt = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)');
    const result = stmt.run(name, description);
    return { id: result.lastInsertRowid, name, description };
  }

  update(id, data) {
    const { name, description } = data;
    const stmt = db.prepare('UPDATE categories SET name = ?, description = ? WHERE id = ?');
    const result = stmt.run(name, description, id);
    return result.changes > 0 ? { id, name, description } : null;
  }

  delete(id) {
    const stmt = db.prepare('DELETE FROM categories WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}

module.exports = new CategoryRepository();
