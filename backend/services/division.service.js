const divisionRepository = require('../repositories/division.repository');

class DivisionService {
  getAllDivisions() {
    return divisionRepository.findAll();
  }

  getDivisionById(id) {
    return divisionRepository.findById(id);
  }

  createDivision(data) {
    return divisionRepository.create(data);
  }

  updateDivision(id, data) {
    return divisionRepository.update(id, data);
  }

  deleteDivision(id) {
    return divisionRepository.delete(id);
  }
}

module.exports = new DivisionService();
