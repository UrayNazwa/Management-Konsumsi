const itemRepository = require('../repositories/item.repository');

class ItemService {
  getAllItems() {
    return itemRepository.findAll();
  }

  getItemById(id) {
    return itemRepository.findById(id);
  }

  createItem(data) {
    return itemRepository.create(data);
  }

  updateItem(id, data) {
    return itemRepository.update(id, data);
  }

  deleteItem(id) {
    return itemRepository.delete(id);
  }
}

module.exports = new ItemService();
