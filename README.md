# Amazon SES Email Service Implementation

A comprehensive Node.js application demonstrating Amazon Simple Email Service (SES) integration with dynamic email templating using Handlebars and a mock database system.

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Flow](#architecture-flow)
3. [Amazon SES Setup](#amazon-ses-setup)
4. [Email Template System](#email-template-system)
5. [Installation & Configuration](#installation--configuration)
6. [How It Works](#how-it-works)
7. [File Structure & Responsibilities](#file-structure--responsibilities)
8. [Running the Application](#running-the-application)
9. [Troubleshooting](#troubleshooting)

## 🎯 Project Overview

This project demonstrates a production-ready email sending system using:
- **Amazon SES** for reliable email delivery
- **Handlebars.js** for dynamic email templates
- **Environment-based configuration** for security
- **Mock database** for template and recipient management

### Key Features
- ✅ Dynamic email personalization
- ✅ HTML and text email support
- ✅ Template-based email system
- ✅ Environment-specific configurations
- ✅ Error handling and logging
- ✅ Sandbox-to-production ready

## 🏗️ Architecture Flow

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   mock-db.js    │    │ send-mock-email  │    │   Amazon SES    │
│                 │    │      .js         │    │                 │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │ ┌─────────────┐ │
│ │ Email       │ │───▶│ │ Template     │ │───▶│ │ Email       │ │
│ │ Templates   │ │    │ │ Compiler     │ │    │ │ Delivery    │ │
│ │ (Subject,   │ │    │ │ (Handlebars) │ │    │ │ Service     │ │
│ │ HTML, Text) │ │    │ └──────────────┘ │    │ └─────────────┘ │
│ └─────────────┘ │    │ ┌──────────────┐ │    │                 │
│                 │    │ │ SES Client   │ │    │                 │
│ ┌─────────────┐ │    │ │ Config       │ │    │                 │
│ │ Recipients  │ │───▶│ │ (AWS SDK)    │ │    │                 │
│ │ Data        │ │    │ └──────────────┘ │    │                 │
│ │ (Email,     │ │    │                  │    │                 │
│ │ Variables)  │ │    │ ┌──────────────┐ │    │                 │
│ └─────────────┘ │    │ │ Email        │ │    │                 │
│                 │    │ │ Sender       │ │    │                 │
│                 │    │ │ Function     │ │    │                 │
│                 │    │ └──────────────┘ │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### Data Flow Explanation

1. **Template Loading**: Email templates are loaded from `mock-db.js`
2. **Recipient Processing**: Recipient data is merged with templates
3. **Template Compilation**: Handlebars compiles templates with dynamic data
4. **Email Construction**: Complete email is built with HTML and text versions
5. **SES Integration**: AWS SES client sends the email via Amazon's infrastructure
6. **Response Handling**: Success/error responses are logged with Message IDs

## ⚙️ Amazon SES Setup

### Prerequisites

1. **AWS Account**: Active AWS account with SES access
2. **IAM User**: Dedicated IAM user for SES operations
3. **Verified Identity**: Email address or domain verified in SES

### Step-by-Step SES Configuration

#### 1. Create IAM User
```bash
# Via AWS Console or CLI
aws iam create-user --user-name ses-email-user
```

#### 2. Attach Required Policies
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ses:SendEmail",
        "ses:SendRawEmail",
        "ses:ListVerifiedEmailAddresses",
        "ses:VerifyEmailIdentity"
      ],
      "Resource": "*"
    }
  ]
}
```

#### 3. Generate Access Keys
```bash
aws iam create-access-key --user-name ses-email-user
```

#### 4. Verify Email Identity (Sandbox Mode)
```bash
# Verify sender email
aws ses verify-email-identity \
  --email-address your-email@example.com \
  --region your-aws-region

# List verified emails
aws ses list-verified-email-addresses --region your-aws-region
```

#### 5. Configure Environment Variables
Create `.env` file:
```env
AWS_ACCESS_KEY_ID=AKIAxxxxx
AWS_SECRET_ACCESS_KEY=xxxxxxxxx
AWS_REGION=us-east-1
VERIFIED_EMAIL=your-email@example.com
```

### Sandbox vs Production Mode

| Feature | Sandbox Mode | Production Mode |
|---------|--------------|-----------------|
| **Recipients** | Only verified emails | Any email address |
| **Daily Limit** | 200 emails | Custom quota |
| **Rate Limit** | 1 email/second | Higher limits |
| **Use Case** | Development & Testing | Production deployment |

**To move to production**: Request production access in AWS SES console and verify your sending domain.

## 📧 Email Template System

### Template Structure in mock-db.js

```javascript
export const emailTemplates = {
  welcome: {
    subject: "Welcome to Atlantic Connect, {{firstName}}!",
    html: `
      <h1>Hello {{firstName}} {{lastName}},</h1>
      <p>Thank you for joining Atlantic Connect.</p>
      <p>Your first shift is scheduled at {{shiftTime}}.</p>
      <p>Best regards,<br> Atlantic Connect Team</p>
    `,
    text: `
      Hello {{firstName}} {{lastName}},
      Thank you for joining Atlantic Connect.
      Your first shift is scheduled at {{shiftTime}}.
      Best regards,
      Atlantic Connect Team
    `
  }
};
```

### Template Variables System

#### Supported Variables
- `{{firstName}}`: Recipient's first name
- `{{lastName}}`: Recipient's last name
- `{{shiftTime}}`: Scheduled shift time and date
- Custom variables can be added as needed

#### Recipient Data Structure
```javascript
{
  email: "recipient@example.com",
  data: {
    firstName: "John",
    lastName: "Doe",
    shiftTime: "9:00 AM, Oct 7th, 2025"
  }
}
```

### Template Compilation Process

```javascript
// 1. Load template from mock-db.js
const template = emailTemplates.welcome;

// 2. Compile Handlebars templates
const subjectTemplate = Handlebars.compile(template.subject);
const htmlTemplate = Handlebars.compile(template.html);
const textTemplate = Handlebars.compile(template.text);

// 3. Render with recipient data
const renderedSubject = subjectTemplate(recipient.data);
const renderedHtml = htmlTemplate(recipient.data);
const renderedText = textTemplate(recipient.data);
```

### Email Output Examples

#### HTML Version:
```html
<h1>Hello Divya Devaraj,</h1>
<p>Thank you for joining Atlantic Connect.</p>
<p>Your first shift is scheduled at 9:00 AM, Oct 7th, 2025.</p>
<p>Best regards,<br> Atlantic Connect Team</p>
```

#### Text Version:
```
Hello Divya Devaraj,
Thank you for joining Atlantic Connect.
Your first shift is scheduled at 9:00 AM, Oct 7th, 2025.
Best regards,
Atlantic Connect Team
```

## 🚀 Installation & Configuration

### 1. Clone and Install
```bash
git clone <repository-url>
cd ses-demo
npm install
```

### 2. Environment Setup
```bash
# Copy example environment file (if exists)
cp .env.example .env

# Or create new .env file
touch .env
```

### 3. Configure AWS Credentials
Edit `.env` file:
```env
# AWS Configuration
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_REGION=your_preferred_region

# Email Configuration
VERIFIED_EMAIL=your_verified_email@example.com
```

### 4. Verify Email in SES Console
1. Go to AWS SES Console
2. Navigate to "Verified identities"
3. Click "Create identity"
4. Select "Email address"
5. Enter your email and click "Create identity"
6. Check your email and click the verification link

## 🔧 How It Works

### Complete Execution Flow

#### Phase 1: Initialization
```javascript
// Load environment variables
dotenv.config();

// Initialize SES client with credentials
const sesClient = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});
```

#### Phase 2: Template Processing
```javascript
// Load email template and recipients
const template = emailTemplates.welcome;
const recipients = [/* recipient data */];

for (const recipient of recipients) {
  // Compile templates with Handlebars
  const subjectTemplate = Handlebars.compile(template.subject);
  const htmlTemplate = Handlebars.compile(template.html);
  const textTemplate = Handlebars.compile(template.text);

  // Render templates with recipient data
  const renderedSubject = subjectTemplate(recipient.data);
  const renderedHtml = htmlTemplate(recipient.data);
  const renderedText = textTemplate(recipient.data);
}
```

#### Phase 3: Email Construction
```javascript
async function sendEmail(toEmail, subject, htmlBody, textBody) {
  const params = {
    Source: process.env.VERIFIED_EMAIL,        // Verified sender
    Destination: { ToAddresses: [toEmail] },   // Recipient
    Message: {
      Subject: { Data: subject },              // Compiled subject
      Body: {
        Html: { Data: htmlBody },              // Compiled HTML
        Text: { Data: textBody }               // Compiled text
      }
    }
  };
}
```

#### Phase 4: Email Delivery
```javascript
try {
  const command = new SendEmailCommand(params);
  const response = await sesClient.send(command);
  console.log(`Email sent! Message ID: ${response.MessageId}`);
} catch (error) {
  console.error(`Failed to send email: ${error.message}`);
}
```

### Interconnected Components

#### 1. mock-db.js ↔ send-mock-email.js
- **mock-db.js** provides templates and recipient data
- **send-mock-email.js** imports and processes this data
- Variables from recipient data populate template placeholders

#### 2. template.js ↔ send-mock-email.js
- **template.js** demonstrates Handlebars compilation
- **send-mock-email.js** uses the same compilation pattern
- Shows how to integrate templating into email flow

#### 3. .env ↔ send-mock-email.js
- **.env** stores secure AWS configuration
- **send-mock-email.js** loads these via dotenv
- Credentials never hardcoded in source code

#### 4. AWS SES ↔ send-mock-email.js
- **send-mock-email.js** creates SES client with credentials
- AWS SDK handles API communication and authentication
- SES manages email delivery and provides Message IDs

## 📁 File Structure & Responsibilities

```
ses-demo/
├── 📄 package.json              # Dependencies and project metadata
├── 📄 send-mock-email.js        # Main application - orchestrates entire flow
├── 📄 mock-db.js               # Data layer - templates and recipients
├── 📄 template.js              # Templating demonstration
├── 📄 .env                     # Configuration - AWS credentials (SECURE)
├── 📄 README.md                # This documentation
└── 📄 SES_DOCUMENTATION.md     # Detailed technical documentation
```

### File Responsibilities

#### `send-mock-email.js` - Main Application Logic
- **Purpose**: Central coordinator of the email sending process
- **Responsibilities**:
  - Load AWS configuration from environment
  - Initialize SES client with credentials
  - Import templates and recipients from mock-db
  - Compile Handlebars templates with recipient data
  - Construct email parameters for SES
  - Execute email sending via AWS SES
  - Handle errors and log responses
- **Dependencies**: `@aws-sdk/client-ses`, `dotenv`, `handlebars`, `./mock-db.js`

#### `mock-db.js` - Data Management
- **Purpose**: Provides structured data for email templates and recipients
- **Responsibilities**:
  - Define email template structures (subject, HTML, text)
  - Maintain recipient database with contact information
  - Store template variables for personalization
  - Export data in structured format for application use
- **Structure**: Template objects with Handlebars variables

#### `template.js` - Templating System Demo
- **Purpose**: Demonstrates Handlebars template compilation
- **Responsibilities**:
  - Show template compilation syntax
  - Demonstrate variable substitution
  - Provide example for extending template system
- **Usage**: Educational reference for template integration

#### `.env` - Secure Configuration
- **Purpose**: Store sensitive credentials and configuration
- **Responsibilities**:
  - AWS access credentials
  - Region configuration
  - Verified sender email
- **Security**: Never committed to version control

#### `package.json` - Project Configuration
- **Purpose**: Define project dependencies and metadata
- **Key Dependencies**:
  - `@aws-sdk/client-ses`: AWS SES integration
  - `dotenv`: Environment variable management
  - `handlebars`: Template engine

## 🏃‍♂️ Running the Application

### Quick Start
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
# Edit .env file with your AWS credentials

# 3. Verify sender email in AWS SES console

# 4. Run the application
node send-mock-email.js
```

### Expected Console Output
```
Starting mock email sending test...
Sending email to: divya.devaraj@aikyro.com
Email sent to divya.devaraj@aikyro.com. Message ID: 0107018e7c2d4b7a-8b3c4d5e6f7a8b9c
Sending email to: testuser2@example.com
Email sent to testuser2@example.com. Message ID: 0107018e7c2d4b7a-9d0e1f2a3b4c5d6e
```

### Test Email Content
Recipients will receive personalized emails like:

**Subject**: `Welcome to Atlantic Connect, Divya!`

**HTML Body**:
```html
<h1>Hello Divya Devaraj,</h1>
<p>Thank you for joining Atlantic Connect.</p>
<p>Your first shift is scheduled at 9:00 AM, Oct 7th, 2025.</p>
<p>Best regards,<br> Atlantic Connect Team</p>
```

**Text Body**:
```
Hello Divya Devaraj,
Thank you for joining Atlantic Connect.
Your first shift is scheduled at 9:00 AM, Oct 7th, 2025.
Best regards,
Atlantic Connect Team
```

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. Email Address Not Verified
```
Error: Email address is not verified.
```
**Solution**:
- Verify both sender and recipient emails in AWS SES console
- In sandbox mode, ALL recipient emails must be verified

#### 2. Invalid AWS Credentials
```
Error: The security token included in the request is invalid.
```
**Solution**:
- Check AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in .env
- Ensure IAM user has required SES permissions
- Verify AWS_REGION is correct

#### 3. Template Variable Not Found
```
Output: Hello ,
```
**Solution**:
- Ensure recipient data includes all template variables
- Check variable names match exactly between template and data
- Verify Handlebars syntax: `{{variableName}}`

#### 4. Module Not Found Error
```
Error: Cannot find module '@aws-sdk/client-ses'
```
**Solution**:
```bash
npm install
```

#### 5. Rate Limiting (Production)
```
Error: Maximum sending rate exceeded.
```
**Solution**:
- Implement delays between batch emails
- Request higher sending limits from AWS
- Use SES sending queue for bulk operations

### Debug Mode

Add detailed logging to `send-mock-email.js`:
```javascript
console.log('Environment Variables:', {
  region: process.env.AWS_REGION,
  hasAccessKey: !!process.env.AWS_ACCESS_KEY_ID,
  hasSecretKey: !!process.env.AWS_SECRET_ACCESS_KEY,
  verifiedEmail: process.env.VERIFIED_EMAIL
});

console.log('Recipient Data:', recipient);
console.log('Rendered Subject:', renderedSubject);
console.log('SES Parameters:', params);
```

### Verification Commands

```bash
# Check SES quota and limits
aws ses get-send-quota --region your-region

# List verified identities
aws ses list-verified-email-addresses --region your-region

# Check sending statistics
aws ses get-send-statistics --region your-region
```

---

## 📚 Additional Resources

- [AWS SES Developer Guide](https://docs.aws.amazon.com/ses/)
- [Handlebars.js Documentation](https://handlebarsjs.com/)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [SES Pricing](https://aws.amazon.com/ses/pricing/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License - see the `package.json` file for details.