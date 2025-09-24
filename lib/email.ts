import nodemailer from "nodemailer";
import { validateEmailData, type CertificateEmailData } from "./validations/certificate";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.GOOGLE_USER,
        pass: process.env.GOOGLE_APP_PASSWORD,
    },
});

transporter.verify((error, success) => {
    if (error) {
        console.error("Error setting up email transporter:", error);
    } else {
        console.log("Email transporter is ready to send messages");
    }
});

export async function sendCertificateEmail(data: unknown): Promise<boolean> {
  try {
    const validation = validateEmailData(data)
    
    if (!validation.success) {
      console.error("Invalid email data:", validation.error)
      return false
    }

    const { to, name, school, district } = validation.data!

    const mailOptions = {
      from: `"Certificate System" <${process.env.GMAIL_USER}>`,
      to: to,
      subject: "Your Certificate Registration Confirmation",
      html: generateCertificateEmailHTML({ name, school, district }),
      text: generateCertificateEmailText({ name, school, district }),
    }

    const info = await transporter.sendMail(mailOptions)
    console.log("Certificate email sent:", info.messageId)
    return true
  } catch (error) {
    console.error("Failed to send certificate email:", error)
    return false
  }
}

function generateCertificateEmailHTML({ name, school, district }: Omit<CertificateEmailData, "to">): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Certificate Registration Confirmation</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .certificate-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🎓 Certificate Registration Confirmed</h1>
        <p>Your certificate registration has been successfully processed</p>
      </div>
      
      <div class="content">
        <h2>Hello ${name},</h2>
        
        <p>Thank you for registering for your certificate! We have successfully received your registration with the following details:</p>
        
        <div class="certificate-details">
          <h3>📋 Registration Details</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>School:</strong> ${school}</p>
          <p><strong>District:</strong> ${district}</p>
          <p><strong>Registration Date:</strong> ${new Date().toLocaleDateString()}</p>
        </div>
        
        <p>Your certificate is being processed and will be available soon. You will receive another email with your certificate attachment once it's ready.</p>
        
        <p>If you have any questions or concerns, please don't hesitate to contact our support team.</p>
        
        <div class="footer">
          <p>This is an automated message. Please do not reply to this email.</p>
          <p>&copy; ${new Date().getFullYear()} Certificate System. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

function generateCertificateEmailText({ name, school, district }: Omit<CertificateEmailData, "to">): string {
  return `
Certificate Registration Confirmed

Hello ${name},

Thank you for registering for your certificate! We have successfully received your registration with the following details:

Registration Details:
- Name: ${name}
- School: ${school}
- District: ${district}
- Registration Date: ${new Date().toLocaleDateString()}

Your certificate is being processed and will be available soon. You will receive another email with your certificate attachment once it's ready.

If you have any questions or concerns, please contact our support team.

This is an automated message. Please do not reply to this email.

© ${new Date().getFullYear()} Certificate System. All rights reserved.
  `
}