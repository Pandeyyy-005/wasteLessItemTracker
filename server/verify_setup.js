require('dotenv').config();
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');

const verifySetup = async () => {
    console.log('--- Verifying Setup ---');
    console.log(`Using MongoDB URI: ${process.env.MONGODB_URI.split('@')[1] ? '...' + process.env.MONGODB_URI.split('@')[1] : 'Invalid URI format'}`); // Hide password
    console.log(`Using Email User: ${process.env.EMAIL_USER}`);

    // 1. Test MongoDB Connection
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connection Successful!');
    } catch (err) {
        console.error('❌ MongoDB Connection Failed:', err.message);
    }

    // 2. Test Email Sending
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // Verify transporter configuration
        await transporter.verify();
        console.log('✅ Email Transporter Configuration Valid!');

        // Send Test Email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER, // Send to self
            subject: 'Wasteless Test Email',
            text: 'If you are reading this, your email configuration is working correctly!'
        });
        console.log('✅ Test Email Sent Successfully! Check your inbox.');

    } catch (err) {
        console.error('❌ Email Sending Failed:', err.message);
        if (err.code === 'EAUTH') {
            console.error('   Hint: Check your Email and App Password. Ensure "Less secure app access" is ON or use App Passwords.');
        }
    }

    // Cleanup
    await mongoose.disconnect();
    process.exit();
};

verifySetup();
