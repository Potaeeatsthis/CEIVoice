// src/components/emails/WelcomeEmail.tsx

import React from 'react';
import { PlainEmailLayout, plainEmailStyles } from './EmailLayout';

interface WelcomeEmailProps {
  fullName: string;
  role: string;
}

export const WelcomeEmail: React.FC<Readonly<WelcomeEmailProps>> = ({
  fullName,
  role,
}) => {
  return (
    <PlainEmailLayout footerText="© 2026 CEiVoice System. All rights reserved.">
      {/* Badge */}
      <div style={plainEmailStyles.badge}>New Account</div>

      <h2 style={plainEmailStyles.title}>Welcome to CEiVoice</h2>

      <p style={plainEmailStyles.text}>Hello {fullName},</p>

      <p style={plainEmailStyles.text}>
        We have successfully set up your account. Our system has registered your credentials and assigned your access level.
      </p>

      {/* Details Box */}
      <div style={plainEmailStyles.detailsBox}>
        <div style={styles.detailItem}>
          <p style={styles.detailLabel}>ACCOUNT NAME</p>
          <p style={styles.detailValue}>{fullName}</p>
        </div>

        <div style={styles.detailItem}>
          <p style={styles.detailLabel}>ASSIGNED ROLE</p>
          <p style={styles.detailValue}>{role}</p>
        </div>

        <div style={{ ...styles.detailItem, marginBottom: 0 }}>
          <p style={styles.detailLabel}>STATUS</p>
          <p style={styles.detailValue}>Active & Ready</p>
        </div>
      </div>

      <p style={plainEmailStyles.text}>
        You can now log in to the system and begin using your workspace. If you run into any issues, please reach out to our support team.
      </p>
    </PlainEmailLayout>
  );
};

// --- Email-Safe Inline Styles ---
const styles = {
  detailItem: {
    marginBottom: '20px',
  },
  detailLabel: {
    margin: '0 0 6px 0',
    color: '#737373',
    fontSize: '12px',
    fontWeight: 'bold',
    letterSpacing: '1px',
    textTransform: 'uppercase' as const,
  },
  detailValue: {
    margin: 0,
    color: '#ffffff',
    fontSize: '16px',
  },
};
