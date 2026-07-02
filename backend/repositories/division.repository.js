const db = require('../config/database');

class DivisionRepository {
  findAll() {
    return db.prepare('SELECT * FROM divisions').all();
  }

  findById(id) {
    return db.prepare('SELECT * FROM divisions WHERE id = ?').get(id);
  }

  create(data) {
    const { name, description } = data;
    const stmt = db.prepare('INSERT INTO divisions (name, description) VALUES (?, ?)');
    const result = stmt.run(name, description);
    return { id: result.lastInsertRowid, name, description };
  }

  update(id, data) {
    const { name, description } = data;
    const stmt = db.prepare('UPDATE divisions SET name = ?, description = ? WHERE id = ?');
    const result = stmt.run(name, description, id);
    return result.changes > 0 ? { id, name, description } : null;
  }

  delete(id) {
    const stmt = db.prepare('DELETE FROM divisions WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}

module.exports = new DivisionRepository();
