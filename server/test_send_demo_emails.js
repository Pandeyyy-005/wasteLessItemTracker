const nodemailer = require('nodemailer');

async function sendDemoEmails() {
  try {
    const testAccount = await nodemailer.createTestAccount();
    console.log('Ethereal test account created:', testAccount.user);

    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });

    const itemName = 'Demo Apple';
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);

    const msgs = [
      {
        subject: 'Item Added to Wasteless Inventory',
        html: `
          <h3>New Item Added</h3>
          <p><strong>Item:</strong> ${itemName}</p>
          <p><strong>Quantity:</strong> 2</p>
          <p><strong>Expiry Date:</strong> ${expiryDate.toDateString()}</p>
        `
      },
      {
        subject: `⚠️ Alert: ${itemName} expires in 7 days!`,
        html: `
          <h3>Expiring Soon!</h3>
          <p>Your item <strong>${itemName}</strong> is expiring on ${expiryDate.toDateString()}.</p>
        `
      },
      {
        subject: `Did you use ${itemName}?`,
        html: `
          <h3>Item Expired Yesterday</h3>
          <p><strong>${itemName}</strong> expired on ${new Date().toDateString()}.</p>
          <p>What happened to it?</p>
          <div>
            <a href="http://localhost:5000/api/items/action/DEMO_ID?type=used&uid=DEMO_UID">I Used It</a>
            <a href="http://localhost:5000/api/items/action/DEMO_ID?type=wasted&uid=DEMO_UID">It was Wasted</a>
          </div>
        `
      }
    ];

    for (const m of msgs) {
      const info = await transporter.sendMail({
        from: testAccount.user,
        to: 'demo-recipient@example.com',
        subject: m.subject,
        html: m.html
      });

      console.log(`Message sent: ${info.messageId}`);
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    }

    console.log('All demo emails sent via Ethereal.');
  } catch (err) {
    console.error('Error sending demo emails:', err);
    process.exit(1);
  }
}

sendDemoEmails();
