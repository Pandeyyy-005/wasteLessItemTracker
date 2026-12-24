const axios = require('axios');
(async () => {
  try {
    const res = await axios.post('http://localhost:5000/api/items/demo-email-all', {
      email: 'test-email@example.com',
      itemName: 'Demo Item',
      quantity: 1,
      unit: 'pcs',
      category: 'Test'
    });
    console.log('status', res.status, 'data', res.data);
  } catch (err) {
    if (err.response) {
      console.error('err status', err.response.status, 'data', err.response.data);
    } else {
      console.error(err.toString());
    }
  }
})();