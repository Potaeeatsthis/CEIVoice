// src/components/emails/NotificationEmail.tsx

import { Button, Section, Text } from '@react-email/components';
import * as React from 'react';
import { ReactEmailLayout, reactEmailStyles } from './EmailLayout';

interface NotificationEmailProps {
  userName: string;
  ticketTitle: string;
  deadline: string;
  ticketUrl: string;
}

export const NotificationEmail = ({
  userName,
  ticketTitle,
  deadline,
  ticketUrl,
}: NotificationEmailProps) => {
  return (
    <ReactEmailLayout
      preview="Reminder: Ticket deadline is tomorrow"
      footerText="© 2026 CEiVoice System. All rights reserved."
    >
      <Text
        style={{
          ...reactEmailStyles.badge,
          backgroundColor: '#4d3800',
          color: '#fbbf24',
        }}
      >
        Deadline Reminder
      </Text>

      <Text style={reactEmailStyles.title}>Upcoming Ticket Deadline</Text>

      <Text style={reactEmailStyles.text}>Hello {userName},</Text>

      <Text style={reactEmailStyles.text}>
        This is a reminder that the following ticket is due in{' '}
        <strong style={{ color: '#ffffff' }}>1 day</strong>. Please
        ensure it is completed before the deadline to avoid automatic
        failure.
      </Text>

      <Section
        style={{
          ...reactEmailStyles.detailsBox,
          borderLeft: '4px solid #fbbf24',
        }}
      >
        <Text style={reactEmailStyles.detailLabel}>TICKET SUBJECT</Text>
        <Text style={reactEmailStyles.detailValue}>{ticketTitle}</Text>

        <Text style={reactEmailStyles.detailLabel}>DEADLINE</Text>
        <Text style={detailValueLast}>{deadline}</Text>
      </Section>

      <Section style={{ marginTop: '24px', marginBottom: '32px' }}>
        <Button href={ticketUrl} style={reactEmailStyles.button}>
          View Ticket
        </Button>
      </Section>

      <Text style={reactEmailStyles.subtext}>
        This is an automated reminder from CEIVoice. If you have already
        handled this ticket, please disregard this message.
      </Text>
    </ReactEmailLayout>
  );
};

export default NotificationEmail;

const detailValueLast = {
  margin: 0,
  color: '#fbbf24',
  fontSize: '16px',
  fontWeight: 'bold',
};
