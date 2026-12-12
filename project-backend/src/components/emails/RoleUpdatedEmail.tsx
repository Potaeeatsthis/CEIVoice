// src/components/emails/RoleUpdatedEmail.tsx

import { Button, Section, Text } from '@react-email/components';
import * as React from 'react';
import { ReactEmailLayout, reactEmailStyles } from './EmailLayout';

interface RoleUpdatedEmailProps {
  userName: string;
  newRole: string;
  dashboardUrl: string; // passed in from email.ts — role-aware
}

export const RoleUpdatedEmail = ({
  userName,
  newRole,
  dashboardUrl,
}: RoleUpdatedEmailProps) => {
  const isStaff = newRole === 'ADMIN' || newRole === 'ASSIGNEE';

  // Per-role accent colours
  const roleAccent =
    newRole === 'ADMIN'
      ? '#f87171'      // red
      : newRole === 'ASSIGNEE'
      ? '#fbbf24'      // amber
      : '#60a5fa';     // blue for USER

  const roleBg =
    newRole === 'ADMIN'
      ? '#4d0000'
      : newRole === 'ASSIGNEE'
      ? '#4d3800'
      : '#00204d';

  return (
    <ReactEmailLayout
      preview="Your CEiVoice account permissions have been updated"
      footerText="© 2026 CEiVoice System. All rights reserved."
    >
      {/* Dynamic badge colour per role */}
      <Text
        style={{
          ...reactEmailStyles.badge,
          backgroundColor: roleBg,
          color: roleAccent,
        }}
      >
        Role Updated
      </Text>

      <Text style={reactEmailStyles.title}>Account Permissions Changed</Text>

      <Text style={reactEmailStyles.text}>Hello {userName},</Text>

      <Text style={reactEmailStyles.text}>
        Your account permissions on <strong style={{ color: '#ffffff' }}>CEiVoice</strong> have been updated by an administrator.
      </Text>

      <Section
        style={{
          ...reactEmailStyles.detailsBox,
          borderLeft: `4px solid ${roleAccent}`,
        }}
      >
        <Text style={reactEmailStyles.detailLabel}>NEW ROLE</Text>
        <Text
          style={{
            ...detailValueLast,
            color: roleAccent,
          }}
        >
          {newRole}
        </Text>
      </Section>

      <Text style={reactEmailStyles.text}>
        {isStaff
          ? 'You now have access to internal staff tools. Please log in to view your dashboard.'
          : 'Your previous staff privileges have been revoked. You can still access the platform as a standard user.'}
      </Text>

      <Section style={{ marginTop: '24px', marginBottom: '32px' }}>
        <Button href={dashboardUrl} style={reactEmailStyles.button}>
          Go to Dashboard
        </Button>
      </Section>

      <Text style={reactEmailStyles.subtext}>
        If you did not expect this change, please contact your system
        administrator immediately.
      </Text>
    </ReactEmailLayout>
  );
};

export default RoleUpdatedEmail;

const detailValueLast = {
  margin: 0,
  fontSize: '20px',
  fontWeight: 'bold',
};
