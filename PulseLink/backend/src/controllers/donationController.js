const { Donation, Donor, Hospital, BloodRequest, Inventory, sequelize } = require('../models');
const { Op } = require('sequelize');

const safeRollback = async (t) => { if (t && !t.finished) await t.rollback(); };

exports.createDonation = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      donor_id, blood_request_id, hospital_id,
      blood_group, units_donated, donation_date, status, notes
    } = req.body;

    if (!donor_id || !blood_group || !donation_date) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Donor ID, blood group, and donation date are required.' });
    }

    const donor = await Donor.findByPk(donor_id);
    if (!donor) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Donor not found.' });
    }

    const donation = await Donation.create({
      donor_id,
      blood_request_id: blood_request_id || null,
      hospital_id: hospital_id || null,
      blood_group,
      units_donated: units_donated || 1,
      donation_date,
      status: status || 'scheduled',
      notes: notes || null
    }, { transaction: t });

    // If completed, update donor last donation and optionally inventory
    if (status === 'completed') {
      await donor.update({ last_donation_date: donation_date }, { transaction: t });

      if (hospital_id) {
        const [inv] = await Inventory.findOrCreate({
          where: { hospital_id, blood_group },
          defaults: { hospital_id, blood_group, available_units: 0, last_updated: new Date() },
          transaction: t
        });
        await inv.update({
          available_units: inv.available_units + (units_donated || 1),
          last_updated: new Date()
        }, { transaction: t });
      }
    }

    await t.commit();

    const full = await Donation.findByPk(donation.id, {
      include: [
        { model: Donor, as: 'donor', attributes: ['id', 'full_name', 'blood_group', 'phone'] },
        { model: Hospital, as: 'hospital', attributes: ['id', 'hospital_name'] },
        { model: BloodRequest, as: 'bloodRequest', attributes: ['id', 'blood_group', 'status'] }
      ]
    });

    res.status(201).json({ success: true, message: 'Donation record created.', data: full });
  } catch (error) {
    await safeRollback(t);
    console.error('Create donation error:', error);
    res.status(500).json({ success: false, message: 'Failed to create donation record.' });
  }
};

exports.getAllDonations = async (req, res) => {
  try {
    const { donor_id, blood_group, hospital_id, status, page = 1, limit = 20 } = req.query;
    const where = {};

    if (donor_id) where.donor_id = donor_id;
    if (blood_group) where.blood_group = blood_group;
    if (hospital_id) where.hospital_id = hospital_id;
    if (status) where.status = status;

    // Donor can only see own
    if (req.user.role === 'donor') {
      const donor = await Donor.findOne({ where: { user_id: req.user.id } });
      if (!donor) {
        return res.status(404).json({ success: false, message: 'Donor not found.' });
      }
      where.donor_id = donor.id;
    }

    // Hospital can see donations linked to them
    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital) {
        return res.status(404).json({ success: false, message: 'Hospital not found.' });
      }
      where.hospital_id = hospital.id;
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await Donation.findAndCountAll({
      where,
      include: [
        { model: Donor, as: 'donor', attributes: ['id', 'full_name', 'blood_group', 'phone', 'city'] },
        { model: Hospital, as: 'hospital', attributes: ['id', 'hospital_name', 'city'] },
        { model: BloodRequest, as: 'bloodRequest', attributes: ['id', 'blood_group', 'status', 'priority'] }
      ],
      order: [['donation_date', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get donations error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch donations.' });
  }
};

exports.getDonationById = async (req, res) => {
  try {
    const donation = await Donation.findByPk(req.params.id, {
      include: [
        { model: Donor, as: 'donor', attributes: ['id', 'full_name', 'blood_group', 'phone', 'city'] },
        { model: Hospital, as: 'hospital', attributes: ['id', 'hospital_name', 'city'] },
        { model: BloodRequest, as: 'bloodRequest', attributes: ['id', 'blood_group', 'status'] }
      ]
    });

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found.' });
    }

    // Role-based access control
    if (req.user.role === 'donor') {
      const donor = await Donor.findOne({ where: { user_id: req.user.id } });
      if (!donor || donation.donor_id !== donor.id) {
        return res.status(403).json({ success: false, message: 'Access denied. You can only view your own donations.' });
      }
    } else if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital || donation.hospital_id !== hospital.id) {
        return res.status(403).json({ success: false, message: 'Access denied. You can only view donations linked to your hospital.' });
      }
    }
    // Admin can view all

    res.json({ success: true, data: donation });
  } catch (error) {
    console.error('Get donation error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch donation.' });
  }
};

exports.updateDonation = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const donation = await Donation.findByPk(req.params.id);
    if (!donation) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Donation not found.' });
    }

    const { status, units_donated, donation_date, notes, hospital_id, blood_request_id } = req.body;
    const previousStatus = donation.status;
    const previousUnits = donation.units_donated;
    const previousHospitalId = donation.hospital_id;
    const previousBloodGroup = donation.blood_group;

    if (status) donation.status = status;
    if (units_donated !== undefined) donation.units_donated = units_donated;
    if (donation_date) donation.donation_date = donation_date;
    if (notes !== undefined) donation.notes = notes;
    if (hospital_id !== undefined) donation.hospital_id = hospital_id || null;
    if (blood_request_id !== undefined) donation.blood_request_id = blood_request_id || null;

    await donation.save({ transaction: t });

    // Inventory adjustment helper
    const adjustInventory = async (hId, bg, delta) => {
      if (!hId || !bg || delta === 0) return;
      const [inv] = await Inventory.findOrCreate({
        where: { hospital_id: hId, blood_group: bg },
        defaults: {
          hospital_id: hId,
          blood_group: bg,
          available_units: 0,
          last_updated: new Date()
        },
        transaction: t
      });
      const newUnits = Math.max(0, inv.available_units + delta);
      await inv.update({
        available_units: newUnits,
        last_updated: new Date()
      }, { transaction: t });
    };

    // Transition: not completed → completed → add stock
    if (status === 'completed' && previousStatus !== 'completed') {
      const donor = await Donor.findByPk(donation.donor_id);
      if (donor) {
        await donor.update({ last_donation_date: donation.donation_date }, { transaction: t });
      }
      await adjustInventory(donation.hospital_id, donation.blood_group, donation.units_donated);
    }

    // Transition: completed → not completed (cancelled/scheduled) → remove stock
    if (previousStatus === 'completed' && status && status !== 'completed') {
      await adjustInventory(previousHospitalId, previousBloodGroup, -previousUnits);
    }

    // If already completed and units/hospital changed without status change, adjust difference
    if (previousStatus === 'completed' && (!status || status === 'completed')) {
      // Reverse old contribution
      await adjustInventory(previousHospitalId, previousBloodGroup, -previousUnits);
      // Apply new contribution
      await adjustInventory(donation.hospital_id, donation.blood_group, donation.units_donated);
    }

    await t.commit();

    const full = await Donation.findByPk(donation.id, {
      include: [
        { model: Donor, as: 'donor', attributes: ['id', 'full_name', 'blood_group'] },
        { model: Hospital, as: 'hospital', attributes: ['id', 'hospital_name'] },
        { model: BloodRequest, as: 'bloodRequest', attributes: ['id', 'blood_group', 'status'] }
      ]
    });

    res.json({ success: true, message: 'Donation updated.', data: full });
  } catch (error) {
    await safeRollback(t);
    console.error('Update donation error:', error);
    res.status(500).json({ success: false, message: 'Failed to update donation.' });
  }
};
