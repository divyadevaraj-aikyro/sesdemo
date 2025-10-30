# Amazon SES Implementation Documentation

## Overview

This project demonstrates how to use Amazon Simple Email Service (SES) for sending transactional emails through Node.js. The implementation uses AWS SDK v3, Handlebars for templating, and includes a mock database for testing purposes.

## Project Structure

```
ses-demo/
├── package.json              # Project dependencies and configuration
├── send-mock-email.js        # Main email sending logic
├── template.js              # Handlebars template example
├── mock-db.js               # Mock data for email templates and recipients
├── .env                     # AWS credentials and configuration (SECURE FILE)
└── SES_DOCUMENTATION.md     # This documentation file
```

## Files and Their Purpose

### 1. `package.json`
- **Purpose**: Defines project dependencies and metadata
- **Key Dependencies**:
  - `@aws-sdk/client-ses`: AWS SDK v3 for SES functionality
  - `dotenv`: Environment variable management
  - `handlebars`: Template engine for dynamic email content

### 2. `send-mock-email.js` (Main Application File)
- **Purpose**: Core email sending implementation
- **Key Features**:
  - SES client configuration with AWS credentials
  - Email sending function using SES SendEmailCommand
  - Handlebars template compilation and rendering
  - Batch email sending to multiple recipients
- **Environment Variables Used**:
  - `AWS_REGION`: AWS region for SES service
  - `AWS_ACCESS_KEY_ID`: IAM user access key
  - `AWS_SECRET_ACCESS_KEY`: IAM user secret key
  - `VERIFIED_EMAIL`: Verified sender email address

### 3. `mock-db.js`
- **Purpose**: Mock data store for email templates and recipients
- **Contents**:
  - `emailTemplates`: Collection of email templates with subject, HTML, and text versions
  - `recipients`: Array of recipient objects with email addresses and template data
- **Template Variables**: Uses Handlebars syntax (e.g., `{{firstName}}`, `{{lastName}}`)

### 4. `template.js`
- **Purpose**: Simple demonstration of Handlebars template compilation
- **Usage**: Shows basic template compilation and rendering process

### 5. `.env` (Secure Configuration File)
- **Purpose**: Stores sensitive AWS credentials and configuration
- **Contains**:
  - AWS IAM user credentials
  - AWS region configuration
  - Verified sender email address
- **Security Note**: This file should NEVER be committed to version control

## AWS SES Implementation Details

### SES Client Configuration
```javascript
const sesClient = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});
```

### Email Sending Process
1. **Template Compilation**: Handlebars templates are compiled with recipient data
2. **Email Parameters**: Source, destination, and message content are configured
3. **SES Command**: SendEmailCommand is created and executed
4. **Error Handling**: Try-catch blocks handle sending failures gracefully

### Email Structure
```javascript
const params = {
  Source: process.env.VERIFIED_EMAIL,    // Must be verified in SES
  Destination: { ToAddresses: [toEmail] },
  Message: {
    Subject: { Data: subject },
    Body: {
      Html: { Data: htmlBody },           // HTML version
      Text: { Data: textBody }            // Plain text version
    }
  }
};
```

## Environment Setup and Permissions

### Required AWS IAM Permissions
The IAM user needs the following permissions for SES operations:

#### Minimum Required Permissions:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ses:SendEmail",
        "ses:SendRawEmail",
        "ses:SendTemplatedEmail",
        "ses:ListVerifiedEmailAddresses",
        "ses:VerifyEmailIdentity",
        "ses:VerifyEmailAddress"
      ],
      "Resource": "*"
    }
  ]
}
```

#### Recommended Production Permissions:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ses:SendEmail",
        "ses:SendRawEmail",
        "ses:SendTemplatedEmail",
        "ses:SendBulkTemplatedEmail",
        "ses:ListTemplates",
        "ses:CreateTemplate",
        "ses:UpdateTemplate",
        "ses:DeleteTemplate",
        "ses:ListVerifiedEmailAddresses",
        "ses:VerifyEmailIdentity",
        "ses:VerifyEmailAddress",
        "ses:GetSendStatistics",
        "ses:GetSendQuota"
      ],
      "Resource": "*"
    }
  ]
}
```

### Environment Variables Configuration
Create a `.env` file with the following variables:
```env
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_REGION=your_aws_region
VERIFIED_EMAIL=your_verified_email@example.com
```

## Current Implementation: Sandbox Mode vs Production

### Current State (Sandbox Mode)
✅ **What Works Now:**
- Can only send emails to **verified email addresses** only
- Both sender and recipient emails must be verified in AWS SES
- Limited to 200 emails per 24-hour period
- Maximum 1 email per second
- Perfect for development and testing

### Production Readiness
🚀 **What Changes in Production:**
- Can send emails to **any email address** (unverified recipients)
- Higher sending limits (custom quotas can be requested)
- Better deliverability rates
- Requires moving out of SES sandbox

### How to Move to Production
1. **Request Production Access** in AWS SES Console:
   - Navigate to SES > Verified identities > Request production access
   - Provide details about your email sending use case
   - Wait for AWS approval (usually 1-2 business days)

2. **Update Domain Configuration**:
   - Verify your sending domain instead of individual emails
   - Set up DNS records (TXT, CNAME) for domain verification
   - Configure DKIM, SPF, and DMARC for better deliverability

3. **Update Code for Production**:
   ```javascript
   // In production, you can use a domain as source
   const params = {
     Source: "noreply@yourdomain.com", // Verified domain
     Destination: { ToAddresses: [anyEmail@example.com] } // Any email
   };
   ```

## Email Templates and Personalization

### Handlebars Template System
The project uses Handlebars for dynamic email content:

#### Template Structure:
```javascript
const emailTemplate = {
  subject: "Welcome {{firstName}}!",
  html: "<h1>Hello {{firstName}} {{lastName}}</h1><p>Your shift: {{shiftTime}}</p>",
  text: "Hello {{firstName}} {{lastName}}, Your shift: {{shiftTime}}"
};
```

#### Template Compilation:
```javascript
const subjectTemplate = Handlebars.compile(template.subject);
const htmlTemplate = Handlebars.compile(template.html);
const textTemplate = Handlebars.compile(template.text);

// Render with recipient data
const renderedSubject = subjectTemplate(recipientData);
const renderedHtml = htmlTemplate(recipientData);
const renderedText = textTemplate(recipientData);
```

### Supported Template Variables
- `{{firstName}}`: Recipient's first name
- `{{lastName}}`: Recipient's last name
- `{{shiftTime}}`: Scheduled shift time
- Custom variables can be added as needed

## Running the Application

### Prerequisites
1. Node.js installed (version 14 or higher)
2. AWS IAM user with required permissions
3. Verified email address in AWS SES (for sandbox mode)

### Installation and Setup
```bash
# Install dependencies
npm install

# Create .env file with your AWS credentials
cp .env.example .env
# Edit .env with your actual credentials

# Run the email sending test
node send-mock-email.js
```

### Expected Output
```
Starting mock email sending test...
Sending email to: divya.devaraj@aikyro.com
Email sent to divya.devaraj@aikyro.com. Message ID: 0107018e7c2d4b7a-8b3c4d5e6f7a8b9c
Sending email to: testuser2@example.com
Email sent to testuser2@example.com. Message ID: 0107018e7c2d4b7a-9d0e1f2a3b4c5d6e
```

## Error Handling and Troubleshooting

### Common Error Scenarios

#### 1. Email Not Verified
```
Error: Email address is not verified.
```
**Solution**: Verify both sender and recipient emails in AWS SES console.

#### 2. Invalid Credentials
```
Error: The security token included in the request is invalid.
```
**Solution**: Check AWS credentials in .env file for typos and ensure IAM user has proper permissions.

#### 3. Rate Limiting
```
Error: Maximum sending rate exceeded.
```
**Solution**: Implement rate limiting or request higher sending limits in production.

#### 4. Sandbox Restrictions
```
Error: You are not authorized to send to this email address.
```
**Solution**: Either verify the recipient email or request production access.

### Monitoring and Logging
- **Message IDs**: Each successful send returns a Message ID for tracking
- **Error Logging**: Failed sends are logged with specific error messages
- **AWS Console**: Monitor sending statistics in SES > Sending Statistics

## Security Considerations

### Credential Management
- ✅ Store AWS credentials in environment variables
- ✅ Never commit .env files to version control
- ✅ Use IAM users with least-privilege principle
- ✅ Rotate access keys regularly

### Email Security
- ✅ Verify sender identities (email or domain)
- ✅ Implement SPF, DKIM, and DMARC records
- ✅ Monitor bounce and complaint rates
- ✅ Handle unsubscribe requests

## Best Practices for Production

### 1. Deliverability Optimization
- Use verified domains instead of individual emails
- Set up proper DNS records (SPF, DKIM, DMARC)
- Monitor bounce and complaint rates
- Implement proper bounce handling

### 2. Performance Optimization
- Implement email queuing for bulk sending
- Use AWS SES templates for consistent formatting
- Cache compiled Handlebars templates
- Implement retry logic for failed sends

### 3. Monitoring and Analytics
- Track email delivery rates
- Monitor bounce and complaint metrics
- Set up CloudWatch alerts for SES events
- Implement logging for audit purposes

## Next Steps for Teammate

### Immediate Actions:
1. **Review Current Implementation**: Understand the sandbox limitations
2. **Test with Verified Emails**: Add your email to SES verified identities
3. **Run Local Tests**: Execute `node send-mock-email.js` to verify functionality

### Production Planning:
1. **Request Production Access**: Start the process with AWS support
2. **Domain Verification**: Verify your sending domain instead of individual emails
3. **DNS Configuration**: Set up SPF, DKIM, and DMARC records
4. **IAM Policy Review**: Ensure proper permissions for production use

### Code Enhancements:
1. **Error Handling**: Implement more robust error handling and retry logic
2. **Email Templates**: Expand template system for different email types
3. **Database Integration**: Replace mock-db.js with actual database
4. **API Integration**: Integrate with your application's email service

## Support and Resources

### AWS Documentation
- [Amazon SES Developer Guide](https://docs.aws.amazon.com/ses/)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [Handlebars.js Documentation](https://handlebarsjs.com/)

### AWS SES Limits and Pricing
- [SES Pricing](https://aws.amazon.com/ses/pricing/)
- [SES Service Limits](https://docs.aws.amazon.com/ses/latest/dg/limits.html)

### Common AWS SES Commands
```bash
# List verified email addresses
aws ses list-verified-email-addresses --region your-region

# Verify a new email address
aws ses verify-email-identity --email-address user@example.com --region your-region

# Get send quota
aws ses get-send-quota --region your-region

# Get sending statistics
aws ses get-send-statistics --region your-region
```

---

f.