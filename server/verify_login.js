const axios = require('axios');

async function testLogin() {
    console.log('🔐 Testing authentication with new password...\n');
    
    try {
        const response = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'namasteduniya001@gmail.com',
            password: 'Test@1234'
        });
        console.log('✅ Login successful!');
        console.log(`\n📝 Response Details:`);
        console.log(`   Token: ${response.data.token.substring(0, 30)}...`);
        console.log(`   User: ${response.data.user.displayName}`);
        console.log(`   Email: ${response.data.user.email}`);
        console.log(`   Admin: ${response.data.user.isAdmin}`);
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            console.log('❌ Cannot connect to server');
            console.log('   Make sure the server is running on port 5000');
            console.log('   Start it with: cd server && npm start');
        } else if (error.response?.data?.msg) {
            console.log('❌ Login failed');
            console.log(`   Error: ${error.response.data.msg}`);
        } else {
            console.log('❌ Error:', error.message);
        }
    }
    process.exit();
}

// Wait a bit for the server to be ready
setTimeout(testLogin, 1000);
