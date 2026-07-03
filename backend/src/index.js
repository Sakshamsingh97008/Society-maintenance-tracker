require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { sequelize } = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/notices', require('./routes/notices'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/amenities', require('./routes/amenities'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// Start
const start = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('Database connected and synced');

    // Seed data
    const { User, Amenity } = require('./models');
    
    // Seed admin
    const admin = await User.findOne({ where: { role: 'admin' } });
    if (!admin) {
      await User.create({
        name: 'Admin',
        email: 'admin@society.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('Default admin created: admin@society.com / admin123');
    }

    // Seed Amenities
    const amenityCount = await Amenity.count();
    if (amenityCount === 0) {
      await Amenity.bulkCreate([
        { name: 'Clubhouse', description: 'Available for events and gatherings', capacity: 50 },
        { name: 'Gym', description: 'State-of-the-art fitness center', capacity: 10 },
        { name: 'Swimming Pool', description: 'Clean and maintained pool', capacity: 20 },
        { name: 'Tennis Court', description: 'Outdoor clay court', capacity: 4 }
      ]);
      console.log('Seed amenities created');
    }

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Startup error:', err);
    process.exit(1);
  }
};

start();
