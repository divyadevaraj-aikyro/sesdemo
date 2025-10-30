import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import dotenv from "dotenv";
import Handlebars from "handlebars";
import { emailTemplates, recipients } from "./mock-db.js";

dotenv.config();

const sesClient = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

async function sendEmail(toEmail, subject, htmlBody, textBody) {
  const params = {
    Source: process.env.VERIFIED_EMAIL,
    Destination: { ToAddresses: [toEmail] },
    Message: {
      Subject: { Data: subject },
      Body: {
        Html: { Data: htmlBody },
        Text: { Data: textBody }
      }
    }
  };

  try {
    const command = new SendEmailCommand(params);
    const response = await sesClient.send(command);
    console.log(`Email sent to ${toEmail}. Message ID: ${response.MessageId}`);
  } catch (error) {
    console.error(`Failed to send email to ${toEmail}:`, error.message);
  }
}

async function runMockTest() {
  const template = emailTemplates.welcome;
  console.log("Starting mock email sending test...");

  for (const recipient of recipients) {
    // Compile templates with Handlebars
    const subjectTemplate = Handlebars.compile(template.subject);
    const htmlTemplate = Handlebars.compile(template.html);
    const textTemplate = Handlebars.compile(template.text);

    // Render the templates with the recipient's data
    const renderedSubject = subjectTemplate(recipient.data);
    const renderedHtml = htmlTemplate(recipient.data);
    const renderedText = textTemplate(recipient.data);

    console.log(`Sending email to: ${recipient.email}`);
    await sendEmail(recipient.email, renderedSubject, renderedHtml, renderedText);
  }
}

runMockTest();