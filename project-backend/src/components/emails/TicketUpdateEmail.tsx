// src/components/emails/TicketUpdateEmail.tsx

import { Button, Heading, Section, Text } from '@react-email/components';
import { ReactEmailLayout, reactEmailStyles } from './EmailLayout';

type TicketUpdateEmailProps = {
  ticketId: string;
  ticketTitle: string;
  actorName: string;
  recipientName: string;
  type:
    | 'SOLVED'
    | 'FAILED'
    | 'MERGED'
    | 'DEADLINE'
    | 'ASSIGNED'
    | 'ASSIGNED_STAFF'
    | 'REASSIGNED_STAFF';
  newValue?: string;
  link: string;
};

export default function TicketUpdateEmail({
  ticketId,
  ticketTitle,
  actorName,
  recipientName,
  type,
  newValue,
  link,
}: TicketUpdateEmailProps) {
  const previews: Record<string, string> = {
    SOLVED: 'Your ticket has been solved',
    FAILED: 'Your ticket has been marked as failed',
    MERGED: 'Your ticket has been merged',
    DEADLINE: 'Ticket deadline updated',
    ASSIGNED: 'Your ticket has been assigned',
    ASSIGNED_STAFF: 'You have been assigned a ticket',
    REASSIGNED_STAFF: 'A ticket has been reassigned to you',
  };

  const headings: Record<string, string> = {
    SOLVED: 'Ticket Solved',
    FAILED: 'Ticket Marked as Failed',
    MERGED: 'Ticket Merged',
    DEADLINE: 'Deadline Updated',
    ASSIGNED: 'Ticket Assigned',
    ASSIGNED_STAFF: 'New Ticket Assigned',
    REASSIGNED_STAFF: 'Ticket Reassigned',
  };

  const descriptions: Record<string, string> = {
    SOLVED: `${actorName} marked this ticket as solved.`,
    FAILED: `${actorName} marked this ticket as failed.`,
    MERGED: `${actorName} merged this ticket.`,
    DEADLINE: `The deadline has been updated to ${newValue}.`,
    ASSIGNED: `Your ticket has been assigned to ${newValue}.`,
    ASSIGNED_STAFF: 'You are now responsible for this ticket.',
    REASSIGNED_STAFF: 'This ticket has been reassigned to you.',
  };

  return (
    <ReactEmailLayout
      preview={previews[type]}
      headerText="CEIVOICE SUPPORT"
      footerText="© 2026 CEiVoice System. All rights reserved."
    >
      <Text style={reactEmailStyles.badge}>{type.replace('_', ' ')}</Text>

      <Heading style={reactEmailStyles.title}>{headings[type]}</Heading>

      <Text style={reactEmailStyles.text}>Hello {recipientName},</Text>

      <Text style={reactEmailStyles.text}>{descriptions[type]}</Text>

      <Section style={reactEmailStyles.detailsBox}>
        <Text style={reactEmailStyles.detailLabel}>TICKET ID</Text>
        <Text style={reactEmailStyles.detailValue}>#{ticketId}</Text>

        <Text style={reactEmailStyles.detailLabel}>SUBJECT</Text>
        <Text style={detailValueLast}>{ticketTitle || `Ticket #${ticketId}`}</Text>
      </Section>

      <Section style={{ marginTop: '24px', marginBottom: '32px' }}>
        <Button href={link} style={reactEmailStyles.button}>
          View Ticket
        </Button>
      </Section>

      <Text style={{ ...reactEmailStyles.text, fontSize: '14px', color: '#6b7280' }}>
        You will be notified via email when there are further updates to your request.
      </Text>
    </ReactEmailLayout>
  );
}

const detailValueLast = {
  margin: 0,
  color: '#ffffff',
  fontSize: '16px',
};
