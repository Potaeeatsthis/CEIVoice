// src/components/emails/PasswordChangedEmail.tsx

import React from 'react';
import { PlainEmailLayout, plainEmailStyles } from './EmailLayout';

interface PasswordChangedEmailProps {
  name: string;
}

export const PasswordChangedEmail: React.FC<Readonly<PasswordChangedEmailProps>> = ({
  name,
}) => {
  return (
    <PlainEmailLayout
      footerText={
        <>
          © {new Date().getFullYear()} CEiVoice System. All rights reserved.<br />
          Please do not reply to this automated message.
        </>
      }
      footerTextStyle={{
        ...plainEmailStyles.footerText,
        margin: '0 0 8px 0',
        lineHeight: '1.5',
      }}
    >
      {/* Badge */}
      <div style={plainEmailStyles.badge}>Security Alert</div>

      <h2 style={plainEmailStyles.title}>Password Changed</h2>

      <p style={plainEmailStyles.text}>Hello {name},</p>

      <p style={plainEmailStyles.text}>
        This is a confirmation that the password for your CEiVoice account was successfully updated.
      </p>

      {/* Details Box for emphasis */}
      <div style={plainEmailStyles.detailsBox}>
        <p style={{ margin: 0, color: '#ffffff', fontSize: '15px', lineHeight: '1.6' }}>
          <strong>Did you make this change?</strong><br />
          If you authorized this change, no further action is needed. If you did <strong>not</strong> authorize this change, please contact a system administrator immediately to secure your account.
        </p>
      </div>
    </PlainEmailLayout>
  );
};

export default PasswordChangedEmail;
