require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const UsageWasteLog = require('../models/UsageWasteLog');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    const count = await UsageWasteLog.countDocuments();
    const latest = await UsageWasteLog.find().sort({ timestamp: -1 }).limit(5).populate('item', 'name');
    console.log('UsageWasteLog count:', count);
    latest.forEach(l => console.log(l.action, l.quantity, l.item ? l.item.name : '<no item>', l.timestamp));
    await mongoose.disconnect();
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();
