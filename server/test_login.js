const axios = require('axios');

async function testAuthentication() {
    const testCases = [
        {
            name: 'User 001',
            email: 'namasteduniya001@gmail.com',
            password: 'Test@1234'
        },
        {
            name: 'User 005 (Admin)',
            email: 'namasteduniya005@gmail.com',
            password: 'Admin@123'
        },
        {
            name: 'User 002',
            email: 'namasteduniya002@gmail.com',
            password: 'Admin@123'
        },
        {
            name: 'User 002 (Try Test)',
            email: 'namasteduniya002@gmail.com',
            password: 'Test@1234'
        }
    ];

    for (const testCase of testCases) {
        console.log(`\n📝 Testing: ${testCase.name}`);
        console.log(`   Email: ${testCase.email}`);
        console.log(`   Password: ${testCase.password}`);

        try {
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                email: testCase.email,
                password: testCase.password
            });
            console.log('✅ Login successful!');
            console.log(`   Token: ${response.data.token.substring(0, 20)}...`);
            console.log(`   User: ${response.data.user.displayName} (${response.data.user.email})`);
        } catch (error) {
            console.log('❌ Login failed');
            if (error.response?.data?.msg) {
                console.log(`   Error: ${error.response.data.msg}`);
            } else if (error.message) {
                console.log(`   Error: ${error.message}`);
            }
        }
    }
}

testAuthentication();
