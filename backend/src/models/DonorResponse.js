
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DonorResponse = sequelize.define('DonorResponse', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  request_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  donor_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM(
      'pending',
      'contacted',
      'confirmed',
      'donated',
      'declined'
    ),
    allowNull: false,
    defaultValue: 'pending'
  }
}, {
  tableName: 'donor_responses',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['request_id', 'donor_id']
    }
  ]
});

module.exports = DonorResponse;
