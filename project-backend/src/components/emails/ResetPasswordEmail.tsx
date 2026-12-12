// src/components/emails/ResetPasswordEmail.tsx

import React from 'react';
import { PlainEmailLayout, plainEmailStyles } from './EmailLayout';

interface ResetPasswordEmailProps {
  name: string;
  link: string;
}

export const ResetPasswordEmail: React.FC<Readonly<ResetPasswordEmailProps>> = ({
  name,
  link,
}) => {
  return (
    <PlainEmailLayout footerText={`© ${new Date().getFullYear()} CEiVoice System. All rights reserved.`}>
      {/* Badge */}
      <div style={plainEmailStyles.badge}>Security Action</div>

      <h2 style={plainEmailStyles.title}>Reset Your Password</h2>

      <p style={plainEmailStyles.text}>Hello {name},</p>

      <p style={plainEmailStyles.text}>
        We received a request to reset the password for your CEiVoice account. If you made this request, please click the button below to set a new password:
      </p>

      {/* Details Box / Action Button */}
      <div
        style={{
          ...plainEmailStyles.detailsBox,
          padding: '32px 24px',
          textAlign: 'center',
        }}
      >
        <a href={link} style={styles.button}>
          RESET PASSWORD
        </a>
      </div>

      <p style={plainEmailStyles.text}>
        If you did not request a password reset, you can safely ignore this email. Your current password will remain secure and unchanged.
      </p>
    </PlainEmailLayout>
  );
};

// --- Email-Safe Inline Styles ---
const styles = {
  button: {
    backgroundColor: '#00e676',
    color: '#000000', // Black text for high contrast on green
    padding: '14px 28px',
    borderRadius: '4px',
    fontSize: '15px',
    fontWeight: 'bold',
    textDecoration: 'none',
    display: 'inline-block',
    letterSpacing: '1px',
  },
};

export default ResetPasswordEmail;
