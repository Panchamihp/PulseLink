
const sequelize = require('../config/database');
const User = require('./User');
const Donor = require('./Donor');
const Hospital = require('./Hospital');
const BloodRequest = require('./BloodRequest');
const Inventory = require('./Inventory');
const Donation = require('./Donation');
const DonorResponse = require('./DonorResponse');

// User associations
User.hasOne(Donor, { foreignKey: 'user_id', as: 'donorProfile', onDelete: 'CASCADE' });
Donor.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(Hospital, { foreignKey: 'user_id', as: 'hospitalProfile', onDelete: 'CASCADE' });
Hospital.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Hospital associations
Hospital.hasMany(BloodRequest, { foreignKey: 'hospital_id', as: 'bloodRequests', onDelete: 'CASCADE' });
BloodRequest.belongsTo(Hospital, { foreignKey: 'hospital_id', as: 'hospital' });

Hospital.hasMany(Inventory, { foreignKey: 'hospital_id', as: 'inventory', onDelete: 'CASCADE' });
Inventory.belongsTo(Hospital, { foreignKey: 'hospital_id', as: 'hospital' });

Hospital.hasMany(Donation, { foreignKey: 'hospital_id', as: 'donations', onDelete: 'SET NULL' });
Donation.belongsTo(Hospital, { foreignKey: 'hospital_id', as: 'hospital' });

// Donor associations
Donor.hasMany(Donation, { foreignKey: 'donor_id', as: 'donations', onDelete: 'CASCADE' });
Donation.belongsTo(Donor, { foreignKey: 'donor_id', as: 'donor' });

// BloodRequest associations
BloodRequest.hasMany(Donation, { foreignKey: 'blood_request_id', as: 'donations', onDelete: 'SET NULL' });
Donation.belongsTo(BloodRequest, { foreignKey: 'blood_request_id', as: 'bloodRequest' });

// Donor response associations
BloodRequest.hasMany(DonorResponse, {
  foreignKey: 'request_id',
  as: 'donorResponses',
  onDelete: 'CASCADE'
});

DonorResponse.belongsTo(BloodRequest, {
  foreignKey: 'request_id',
  as: 'bloodRequest'
});

Donor.hasMany(DonorResponse, {
  foreignKey: 'donor_id',
  as: 'responses',
  onDelete: 'CASCADE'
});

DonorResponse.belongsTo(Donor, {
  foreignKey: 'donor_id',
  as: 'donor'
});

module.exports = {
  sequelize,
  User,
  Donor,
  Hospital,
  BloodRequest,
  Inventory,
  Donation,
  DonorResponse
};
