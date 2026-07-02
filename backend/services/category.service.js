const categoryRepository = require('../repositories/category.repository');

class CategoryService {
  getAllCategories() {
    return categoryRepository.findAll();
  }

  getCategoryById(id) {
    return categoryRepository.findById(id);
  }

  createCategory(data) {
    return categoryRepository.create(data);
  }

  updateCategory(id, data) {
    return categoryRepository.update(id, data);
  }

  deleteCategory(id) {
    return categoryRepository.delete(id);
  }
}

module.exports = new CategoryService();
