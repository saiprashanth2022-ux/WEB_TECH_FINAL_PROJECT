
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendPasswordResetEmail = async (email, resetLink) => {
    await transporter.sendMail({
        from: `"Campus Lost & Found" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Reset Your Campus Lost & Found Password",

        text: `You requested a password reset.

Click the following link to reset your password:
${resetLink}

This link is time-limited. If you did not request this, you can ignore this email.`,

        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2>Password Reset</h2>

                <p>You requested a password reset for your
                Campus Lost & Found account.</p>

                <p>
                    <a href="${resetLink}"
                       style="background-color: #e96b63;
                              color: white;
                              padding: 12px 20px;
                              text-decoration: none;
                              border-radius: 6px;
                              display: inline-block;">
                        Reset Password
                    </a>
                </p>

                <p>This link is time-limited.</p>

                <p>If you did not request this, please ignore this email.</p>

                <p>Campus Lost & Found</p>
            </div>
        `
    });
};

module.exports = { sendPasswordResetEmail };
