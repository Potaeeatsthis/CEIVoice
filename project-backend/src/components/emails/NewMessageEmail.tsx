// src/components/emails/NewMessageEmail.tsx

import { Button, Section, Text } from '@react-email/components';
import * as React from 'react';
import { ReactEmailLayout, reactEmailStyles } from './EmailLayout';

interface NewMessageEmailProps {
  recipientName: string;
  senderName: string;
  ticketId: string;
  ticketTitle: string;
  messageContent: string;
  ticketUrl: string;
}

export const NewMessageEmail = ({
  recipientName,
  senderName,
  ticketId,
  ticketTitle,
  messageContent,
  ticketUrl,
}: NewMessageEmailProps) => {
  return (
    <ReactEmailLayout
      preview={`New message in Ticket #${ticketId} from ${senderName}`}
      headerText="CEIVOICE SUPPORT"
      footerText="© 2026 CEiVoice System. All rights reserved."
    >
      <Text style={reactEmailStyles.badge}>New Message</Text>

      <Text style={reactEmailStyles.title}>You have a new message</Text>

      <Text style={reactEmailStyles.text}>Hello {recipientName},</Text>

      <Text style={reactEmailStyles.text}>
        <strong style={{ color: '#ffffff' }}>{senderName}</strong> sent a
        new message on your ticket.
      </Text>

      {/* Ticket details */}
      <Section style={reactEmailStyles.detailsBox}>
        <Text style={reactEmailStyles.detailLabel}>TICKET ID</Text>
        <Text style={detailValue}>#{ticketId}</Text>

        <Text style={reactEmailStyles.detailLabel}>SUBJECT</Text>
        <Text style={detailValue}>{ticketTitle}</Text>

        <Text style={reactEmailStyles.detailLabel}>MESSAGE</Text>
        <Text style={messageBox}>&quot;{messageContent}&quot;</Text>
      </Section>

      <Section style={{ marginTop: '24px', marginBottom: '32px' }}>
        <Button href={ticketUrl} style={reactEmailStyles.button}>
          View Conversation
        </Button>
      </Section>

      <Text style={reactEmailStyles.subtext}>
        To reduce inbox clutter, we won&apos;t email you again for this ticket
        for at least 10 minutes.
      </Text>
    </ReactEmailLayout>
  );
};

export default NewMessageEmail;

const detailValue = {
  margin: '0 0 20px 0',
  color: '#ffffff',
  fontSize: '15px',
};
const messageBox = {
  margin: 0,
  color: '#d4d4d4',
  fontSize: '15px',
  fontStyle: 'italic',
  lineHeight: '1.6',
  backgroundColor: '#1a1a1a',
  padding: '12px 16px',
  borderRadius: '4px',
};
