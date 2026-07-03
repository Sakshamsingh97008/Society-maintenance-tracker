const getMyPayments = async (req, res) => {
  const { Payment } = require('../models');
  try {
    const payments = await Payment.findAll({
      where: { residentId: req.user.id },
      order: [['year', 'DESC'], ['month', 'DESC']]
    });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const payDues = async (req, res) => {
  const { Payment } = require('../models');
  try {
    const { paymentId } = req.body;
    const payment = await Payment.findOne({ where: { id: paymentId, residentId: req.user.id } });
    if (!payment) return res.status(404).json({ message: 'Payment record not found' });
    if (payment.status === 'Paid') return res.status(400).json({ message: 'Already paid' });

    payment.status = 'Paid';
    payment.paymentDate = new Date();
    payment.transactionId = 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    await payment.save();

    res.json({ message: 'Payment successful', payment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllPayments = async (req, res) => {
  const { Payment, User } = require('../models');
  try {
    const payments = await Payment.findAll({
      include: [{ model: User, as: 'resident', attributes: ['name', 'flatNumber'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createBill = async (req, res) => {
  const { Payment } = require('../models');
  try {
    const { residentId, amount, month, year } = req.body;
    const payment = await Payment.create({ residentId, amount, month, year, status: 'Pending' });
    res.status(201).json(payment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getMyPayments,
  payDues,
  getAllPayments,
  createBill
};
