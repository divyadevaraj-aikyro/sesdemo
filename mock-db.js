export const emailTemplates = {
  welcome: {
    subject: "Welcome to Atlantic Connect, {{firstName}}!",
    html: `
      <h1>Hello {{firstName}} {{lastName}},</h1>
      <p>Thank you for joining Atlantic Connect.</p>
      <p>Your first shift is scheduled at {{shiftTime}}.</p>
      <p>Best regards,<br> Atlantic Connect Team</p>`,
    text: `
      Hello {{firstName}} {{lastName}},
      Thank you for joining Atlantic Connect.
      Your first shift is scheduled at {{shiftTime}}.
      Best regards,
      Atlantic Connect Team
    `
  }
};

export const recipients = [
  {
    email: "divya.devaraj@aikyro.com",
    // FIXED: Added the "data" key to this object
    data: {
      firstName: "Divya",
      lastName: "Devaraj",
      shiftTime: "9:00 AM, Oct 7th, 2025"
    }
  },
  {
    email: "testuser2@example.com",
    // FIXED: Added the "data" key to this object
    data: {
      firstName: "Alex",
      lastName: "Morgan",
      shiftTime: "1:00 PM, Oct 7th, 2025"
    }
  }
];