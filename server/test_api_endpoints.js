const axios = require('axios');
const mongoose = require('mongoose');
require('dotenv').config();

const API_URL = 'http://localhost:5000/api';

async function testAPIs() {
    try {
        console.log('Testing APIs...');

        // 1. Get Categories
        console.log('Fetching Categories...');
        const catsRes = await axios.get(`${API_URL}/categories`);
        console.log(`Categories found: ${catsRes.data.length}`);

        // 2. Add Category
        console.log('Adding Category...');
        const newCatName = `TestCat_${Date.now()}`;
        const addCatRes = await axios.post(`${API_URL}/categories`, {
            name: newCatName,
            description: 'Test Description',
            userDefined: true
        });
        console.log(`Category added: ${addCatRes.data.name}`);

        // 3. Get Logs
        console.log('Fetching Logs...');
        const logsRes = await axios.get(`${API_URL}/logs`);
        console.log(`Logs found: ${logsRes.data.length}`);

        console.log('\n--- API VERIFICATION SUCCESSFUL ---');

    } catch (error) {
        console.error('API VERIFICATION FAILED:', error.response ? error.response.data : error.message);
    }
}

testAPIs();
