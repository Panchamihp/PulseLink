const { User, Donor, Hospital, BloodRequest, Inventory, Donation, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalDonors,
      totalHospitals,
      totalRequests,
      pendingRequests,
      approvedRequests,
      fulfilledRequests,
      totalDonations,
      completedDonations
    ] = await Promise.all([
      Donor.count(),
      Hospital.count(),
      BloodRequest.count(),
      BloodRequest.count({ where: { status: 'pending' } }),
      BloodRequest.count({ where: { status: 'approved' } }),
      BloodRequest.count({ where: { status: 'fulfilled' } }),
      Donation.count(),
      Donation.count({ where: { status: 'completed' } })
    ]);

    // Inventory summary
    const inventory = await Inventory.findAll({
      attributes: [
        'blood_group',
        [sequelize.fn('SUM', sequelize.col('available_units')), 'total_units']
      ],
      group: ['blood_group']
    });

    const inventorySummary = {};
    const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    groups.forEach(g => { inventorySummary[g] = 0; });
    inventory.forEach(item => {
      inventorySummary[item.blood_group] = parseInt(item.get('total_units')) || 0;
    });

    // Recent data
    const recentRequests = await BloodRequest.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      include: [{ model: Hospital, as: 'hospital', attributes: ['id', 'hospital_name'] }]
    });

    const recentDonors = await Donor.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      attributes: ['id', 'full_name', 'blood_group', 'city', 'is_available', 'created_at']
    });

    const recentHospitals = await Hospital.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      attributes: ['id', 'hospital_name', 'city', 'verification_status', 'created_at']
    });

    const recentDonations = await Donation.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      include: [
        { model: Donor, as: 'donor', attributes: ['id', 'full_name'] },
        { model: Hospital, as: 'hospital', attributes: ['id', 'hospital_name'] }
      ]
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalDonors,
          totalHospitals,
          totalRequests,
          pendingRequests,
          approvedRequests,
          fulfilledRequests,
          totalDonations,
          completedDonations
        },
        inventorySummary,
        recentRequests,
        recentDonors,
        recentHospitals,
        recentDonations
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard statistics.' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'email', 'role', 'is_active', 'last_login', 'created_at'],
      order: [['created_at', 'DESC']]
    });
    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot modify admin account.' });
    }

    const { is_active } = req.body;
    await user.update({ is_active: !!is_active });
    res.json({ success: true, message: 'User status updated.', data: user });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update user.' });
  }
};
