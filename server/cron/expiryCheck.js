const cron = require('node-cron');
const Item = require('../models/Item');
const User = require('../models/User');
const emailService = require('../utils/emailService');

const startCronJobs = () => {
    // Run every 6 hours to check expiry items more frequently
    cron.schedule('0 */6 * * *', async () => {
        console.log('Running Expiry Check Cron Job...');

        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // Check for items expiring within next 7 days (not yet expired)
            const nextWeek = new Date();
            nextWeek.setDate(today.getDate() + 7);
            nextWeek.setHours(23, 59, 59, 999);

            const upcomingExpiryItems = await Item.find({
                expiryDate: {
                    $gt: today,
                    $lte: nextWeek
                },
                status: 'active'
            }).populate('userId');

            for (const item of upcomingExpiryItems) {
                if (item.userId && item.userId.email) {
                    const daysLeft = Math.ceil((item.expiryDate - today) / (1000 * 60 * 60 * 24));
                    const subject = `⚠️ Alert: ${item.name} expires in ${daysLeft} days!`;
                    const html = `
                        <h3>Item Expiring Soon!</h3>
                        <p>Your item <strong>${item.name}</strong> will expire on <strong>${new Date(item.expiryDate).toDateString()}</strong> (${daysLeft} days from now).</p>
                        <p><strong>Quantity:</strong> ${item.quantity} ${item.unit}</p>
                        <p>Plan to use it soon or it will be wasted!</p>
                    `;
                    await emailService(item.userId.email, subject, html);
                    console.log(`Sent expiry alert for ${item.name} to ${item.userId.email}`);
                }
            }

            // Check for items that expired exactly one day ago
            const yesterday = new Date();
            yesterday.setDate(today.getDate() - 1);
            yesterday.setHours(0, 0, 0, 0);
            const yesterdayEnd = new Date(yesterday);
            yesterdayEnd.setHours(23, 59, 59, 999);

            const recentlyExpiredItems = await Item.find({
                expiryDate: {
                    $gte: yesterday,
                    $lte: yesterdayEnd
                },
                status: 'active'
            }).populate('userId');

            for (const item of recentlyExpiredItems) {
                if (item.userId && item.userId.email) {
                    const subject = `❌ Item Expired: Did you use ${item.name}?`;
                    const baseUrl = process.env.APP_URL || 'http://localhost:5000/api/items/action';
                    const usedLink = `${baseUrl}/${item._id}?type=used&uid=${item.userId._id}`;
                    const wastedLink = `${baseUrl}/${item._id}?type=wasted&uid=${item.userId._id}`;

                    const html = `
                        <h3>Item Expired!</h3>
                        <p><strong>${item.name}</strong> expired on <strong>${new Date(item.expiryDate).toDateString()}</strong>.</p>
                        <p><strong>Quantity:</strong> ${item.quantity} ${item.unit}</p>
                        <p>What happened to this item?</p>
                        <div style="display: flex; gap: 10px;">
                            <a href="${usedLink}" style="padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; display: inline-block;">✓ I Used It</a>
                            <a href="${wastedLink}" style="padding: 12px 24px; background-color: #f44336; color: white; text-decoration: none; border-radius: 5px; display: inline-block;">✗ It was Wasted</a>
                        </div>
                    `;
                    await emailService(item.userId.email, subject, html);
                    console.log(`Sent expired alert for ${item.name} to ${item.userId.email}`);
                }
            }

        } catch (err) {
            console.error('Error in cron job:', err);
        }
    });
};

module.exports = startCronJobs;
