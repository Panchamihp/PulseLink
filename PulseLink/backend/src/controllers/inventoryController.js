const { Inventory, Hospital } = require('../models');
const { Op } = require('sequelize');

exports.getAllInventory = async (req, res) => {
  try {
    const { blood_group, hospital_id } = req.query;
    const where = {};

    if (blood_group) where.blood_group = blood_group;
    if (hospital_id) where.hospital_id = hospital_id;

    // Hospital users only see their own inventory
    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital) {
        return res.status(404).json({ success: false, message: 'Hospital not found.' });
      }
      where.hospital_id = hospital.id;
    }

    const inventory = await Inventory.findAll({
      where,
      include: [
        {
          model: Hospital,
          as: 'hospital',
          attributes: ['id', 'hospital_name', 'city']
        }
      ],
      order: [['blood_group', 'ASC']]
    });

    // Aggregate by blood group for summary
    const summary = {};
    const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    groups.forEach(g => { summary[g] = 0; });
    inventory.forEach(item => {
      summary[item.blood_group] = (summary[item.blood_group] || 0) + item.available_units;
    });

    res.json({ success: true, data: inventory, summary });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch inventory.' });
  }
};

exports.addInventory = async (req, res) => {
  try {
    let hospitalId = req.body.hospital_id;

    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital) {
        return res.status(404).json({ success: false, message: 'Hospital not found.' });
      }
      hospitalId = hospital.id;
    }

    if (!hospitalId) {
      return res.status(400).json({ success: false, message: 'Hospital ID is required.' });
    }

    const { blood_group, available_units } = req.body;
    if (!blood_group || available_units === undefined) {
      return res.status(400).json({ success: false, message: 'Blood group and units are required.' });
    }

    const units = Number(available_units);
    if (available_units === '' || !Number.isInteger(units) || units < 0) {
      return res.status(400).json({ success: false, message: 'Units must be a whole number (0 or more).' });
    }

    const [item, created] = await Inventory.findOrCreate({
      where: { hospital_id: hospitalId, blood_group },
      defaults: {
        hospital_id: hospitalId,
        blood_group,
        available_units: units,
        last_updated: new Date()
      }
    });

    if (!created) {
      await item.update({
        available_units: units,
        last_updated: new Date()
      });
    }

    res.status(created ? 201 : 200).json({
      success: true,
      message: created ? 'Inventory added.' : 'Inventory updated.',
      data: item
    });
  } catch (error) {
    console.error('Add inventory error:', error);
    res.status(500).json({ success: false, message: 'Failed to add inventory.' });
  }
};

exports.updateInventory = async (req, res) => {
  try {
    const item = await Inventory.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory record not found.' });
    }

    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital || item.hospital_id !== hospital.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
    }

    const { available_units } = req.body;
    const units = Number(available_units);
    if (available_units === undefined || available_units === '' || !Number.isInteger(units) || units < 0) {
      return res.status(400).json({ success: false, message: 'Units must be a whole number (0 or more).' });
    }

    await item.update({
      available_units: units,
      last_updated: new Date()
    });

    res.json({ success: true, message: 'Inventory updated.', data: item });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({ success: false, message: 'Failed to update inventory.' });
  }
};
