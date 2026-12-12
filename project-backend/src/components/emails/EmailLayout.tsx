// src/components/emails/EmailLayout.tsx

import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import * as React from 'react';

/**
 * Shared shell and content styles for React Email templates.
 * Templates may spread these and override values for their own accents.
 */
export const reactEmailStyles = {
  main: {
    backgroundColor: '#0a0a0a',
    fontFamily: 'Helvetica, Arial, sans-serif',
    padding: '40px 20px',
  },
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    backgroundColor: '#1a1a1a',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  header: {
    backgroundColor: '#000000',
    padding: '24px',
    textAlign: 'center',
  },
  headerText: {
    margin: 0,
    color: '#00e676',
    fontSize: '18px',
    fontWeight: 'bold',
    letterSpacing: '2px',
    textTransform: 'uppercase',
  },
  body: { padding: '32px' },
  badge: {
    display: 'inline-block',
    backgroundColor: '#004d28',
    color: '#00e676',
    padding: '6px 14px',
    borderRadius: '9999px',
    fontSize: '13px',
    fontWeight: 'bold',
    marginBottom: '24px',
  },
  title: {
    margin: '0 0 24px 0',
    color: '#ffffff',
    fontSize: '26px',
    fontWeight: 'bold',
  },
  text: {
    margin: '0 0 16px 0',
    color: '#a3a3a3',
    fontSize: '15px',
    lineHeight: '1.6',
  },
  subtext: {
    margin: '0 0 16px 0',
    color: '#6b7280',
    fontSize: '13px',
    lineHeight: '1.6',
  },
  detailsBox: {
    backgroundColor: '#262626',
    borderRadius: '6px',
    padding: '24px',
    borderLeft: '4px solid #00e676',
    margin: '32px 0',
  },
  detailLabel: {
    margin: '0 0 6px 0',
    color: '#737373',
    fontSize: '12px',
    fontWeight: 'bold',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  detailValue: {
    margin: '0 0 20px 0',
    color: '#ffffff',
    fontSize: '16px',
  },
  button: {
    backgroundColor: '#00e676',
    color: '#000000',
    padding: '12px 20px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: 'bold',
    display: 'inline-block',
  },
  footer: {
    backgroundColor: '#000000',
    padding: '24px',
    textAlign: 'center',
  },
  footerText: { margin: 0, color: '#525252', fontSize: '13px' },
} satisfies Record<string, React.CSSProperties>;

/**
 * Shared shell/styles for plain React (div/p) templates.
 */
export const plainEmailStyles = {
  wrapper: {
    backgroundColor: '#0a0a0a',
    padding: '40px 20px',
    fontFamily: 'Helvetica, Arial, sans-serif',
  },
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    backgroundColor: '#1a1a1a',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  header: {
    backgroundColor: '#000000',
    padding: '24px',
    textAlign: 'center',
  },
  headerText: {
    margin: 0,
    color: '#00e676',
    fontSize: '18px',
    fontWeight: 'bold',
    letterSpacing: '2px',
    textTransform: 'uppercase',
  },
  body: { padding: '32px' },
  badge: {
    display: 'inline-block',
    backgroundColor: '#004d28',
    color: '#00e676',
    padding: '6px 14px',
    borderRadius: '9999px',
    fontSize: '13px',
    fontWeight: 'bold',
    marginBottom: '24px',
  },
  title: {
    margin: '0 0 24px 0',
    color: '#ffffff',
    fontSize: '26px',
    fontWeight: 'bold',
  },
  text: {
    margin: '0 0 16px 0',
    color: '#a3a3a3',
    fontSize: '15px',
    lineHeight: '1.6',
  },
  detailsBox: {
    backgroundColor: '#262626',
    borderRadius: '6px',
    padding: '24px',
    borderLeft: '4px solid #00e676',
    margin: '32px 0',
  },
  footer: {
    backgroundColor: '#000000',
    padding: '24px',
    textAlign: 'center',
  },
  footerText: { margin: 0, color: '#525252', fontSize: '13px' },
} satisfies Record<string, React.CSSProperties>;

type ReactEmailLayoutProps = {
  preview: string;
  headerText?: string;
  footerText: React.ReactNode;
  children: React.ReactNode;
};

export function ReactEmailLayout({
  preview,
  headerText = 'CEIVOICE SYSTEM',
  footerText,
  children,
}: ReactEmailLayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={reactEmailStyles.main}>
        <Container style={reactEmailStyles.container}>
          <Section style={reactEmailStyles.header}>
            <Text style={reactEmailStyles.headerText}>{headerText}</Text>
          </Section>

          <Section style={reactEmailStyles.body}>{children}</Section>

          <Section style={reactEmailStyles.footer}>
            <Text style={reactEmailStyles.footerText}>{footerText}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

type PlainEmailLayoutProps = {
  footerText: React.ReactNode;
  footerTextStyle?: React.CSSProperties;
  children: React.ReactNode;
};

export function PlainEmailLayout({
  footerText,
  footerTextStyle,
  children,
}: PlainEmailLayoutProps) {
  return (
    <div style={plainEmailStyles.wrapper}>
      <div style={plainEmailStyles.container}>
        <div style={plainEmailStyles.header}>
          <h1 style={plainEmailStyles.headerText}>CEIVOICE SYSTEM</h1>
        </div>

        <div style={plainEmailStyles.body}>{children}</div>

        <div style={plainEmailStyles.footer}>
          <p style={footerTextStyle ?? plainEmailStyles.footerText}>
            {footerText}
          </p>
        </div>
      </div>
    </div>
  );
}
