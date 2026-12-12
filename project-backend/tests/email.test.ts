// Focused regression tests for the email templates and the route send helpers.
//
// Run from project-backend (no ts-node required):
//   TEST_BUILD=$(mktemp -d)
//   ./node_modules/.bin/tsc tests/email.test.ts \
//     --outDir "$TEST_BUILD" --rootDir . \
//     --module commonjs --moduleResolution node --target es2020 \
//     --lib es2020,dom --jsx react-jsx --esModuleInterop \
//     --skipLibCheck --noEmit false
//   NODE_PATH="$PWD/node_modules" node --test \
//     "$TEST_BUILD/tests/email.test.js"
//
// The snapshot hashes were captured from the pre-consolidation templates.
// Normalization only sorts inline style declarations, collapses whitespace
// between tags, and replaces the dynamic copyright year, so any semantic or
// style-value change is caught.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WelcomeEmail } from '../src/components/emails/WelcomeEmail';
import { PasswordChangedEmail } from '../src/components/emails/PasswordChangedEmail';
import ResetPasswordEmail from '../src/components/emails/ResetPasswordEmail';
import RoleUpdatedEmail from '../src/components/emails/RoleUpdatedEmail';
import NotificationEmail from '../src/components/emails/NotificationEmail';
import { NewMessageEmail } from '../src/components/emails/NewMessageEmail';
import TicketCreatedEmail from '../src/components/emails/TicketCreatedEmail';
import TicketUpdateEmail from '../src/components/emails/TicketUpdateEmail';

const cases: Record<string, ReactElement> = {
  welcome: createElement(WelcomeEmail, {
    fullName: 'Ada Lovelace',
    role: 'USER',
  }),
  passwordChanged: createElement(PasswordChangedEmail, {
    name: 'Ada Lovelace',
  }),
  resetPassword: createElement(ResetPasswordEmail, {
    name: 'Ada Lovelace',
    link: 'https://example.test/reset?token=abc',
  }),
  roleUpdatedAdmin: createElement(RoleUpdatedEmail, {
    userName: 'Ada Lovelace',
    newRole: 'ADMIN',
    dashboardUrl: 'https://example.test/admin/tickets',
  }),
  roleUpdatedAssignee: createElement(RoleUpdatedEmail, {
    userName: 'Ada Lovelace',
    newRole: 'ASSIGNEE',
    dashboardUrl: 'https://example.test/assignee/tickets',
  }),
  roleUpdatedUser: createElement(RoleUpdatedEmail, {
    userName: 'Ada Lovelace',
    newRole: 'USER',
    dashboardUrl: 'https://example.test/tickets',
  }),
  notification: createElement(NotificationEmail, {
    userName: 'Ada Lovelace',
    ticketTitle: 'Printer <offline> & "broken"',
    deadline: '12/12/2026',
    ticketUrl: 'https://example.test/assignee/tickets/42',
  }),
  newMessage: createElement(NewMessageEmail, {
    recipientName: 'Ada Lovelace',
    senderName: 'Grace Hopper',
    ticketId: '42',
    ticketTitle: 'Printer <offline> & "broken"',
    messageContent: 'Hello <world> & "quotes"',
    ticketUrl: 'https://example.test/tickets/42',
  }),
  ticketCreated: createElement(TicketCreatedEmail, {
    recipientName: 'Ada Lovelace',
    ticketId: 42,
    ticketTitle: 'Printer <offline> & "broken"',
    ticketDescription: 'A description that should be kept intact. '.repeat(8),
    link: 'https://example.test/tickets/42',
  }),
  ticketUpdateSolved: createElement(TicketUpdateEmail, {
    ticketId: '42',
    ticketTitle: 'Printer <offline> & "broken"',
    actorName: 'Grace Hopper',
    recipientName: 'Ada Lovelace',
    type: 'SOLVED',
    link: 'https://example.test/tickets/42',
  }),
  ticketUpdateFailed: createElement(TicketUpdateEmail, {
    ticketId: '42',
    ticketTitle: 'Printer <offline> & "broken"',
    actorName: 'Grace Hopper',
    recipientName: 'Ada Lovelace',
    type: 'FAILED',
    newValue: 'Paper jam',
    link: 'https://example.test/tickets/42',
  }),
  ticketUpdateAssignedStaff: createElement(TicketUpdateEmail, {
    ticketId: '42',
    ticketTitle: 'Printer <offline> & "broken"',
    actorName: 'Grace Hopper',
    recipientName: 'Ada Lovelace',
    type: 'ASSIGNED_STAFF',
    link: 'https://example.test/assignee/tickets/42',
  }),
};

// Hashes of normalized HTML rendered by the templates before consolidation.
const expectedSnapshots: Record<string, string> = {
  welcome: '81d3938141f4eef748c9f6ca00b3973d381564486e69713bd552a25bc696662f',
  passwordChanged:
    '498527474f8a2be634389ea17f5d17b362721f3e76b2f1c1c6fbe6bd733ad01d',
  resetPassword:
    'aa089a59c59ae87b79a69524d7e239bfbe4e91168b96dbc0e40bbf5e8a8f034a',
  roleUpdatedAdmin:
    'e0f7564f3415eed05b2c082a07a161dd6d7af4a3ad202db5a129831e59f1b759',
  roleUpdatedAssignee:
    '1b1dcba21b3432fefff670d3d61faa3d53f7704eed98cab9d3b605b44994bb21',
  roleUpdatedUser:
    'cff647eb755c4f6088ccd63558957f0084107d43a484aa8919e39ab68e552edf',
  notification:
    '780b9022606659cd90c9752055835bc804733d7ed5e29849f77c7ac754a2780e',
  newMessage:
    '03a6d661d652ec3fb1e50dcd001f71937e851405dfe88d608fdd1325c8aa5fcb',
  ticketCreated:
    '6b3ffc6abae171e8ef5f06def7b1e409570c58d7893e5025ce1c4a1a2c6d9bfd',
  ticketUpdateSolved:
    '5f7158bc34a6dd9abc841bbb6509f8f128db8053ce79571cf434ea1a29645ad9',
  ticketUpdateFailed:
    'fccbf5da1668340490fd31d77c414aff3be813dca3ab6242c859e02ff1659bd8',
  ticketUpdateAssignedStaff:
    '2b6bcba4349d1bf7f2ef2f9433c66e80f701ce0e987db81152d9a18c794185c9',
};

function normalize(html: string): string {
  return html
    .replace(/© \d{4}/g, '© YEAR')
    .replace(/style="([^"]*)"/g, (_match, style: string) => {
      const declarations = style
        .split(';')
        .filter(Boolean)
        .map((declaration) => declaration.trim())
        .sort();
      return `style="${declarations.join(';')}"`;
    })
    .replace(/>\s+</g, '><')
    .trim();
}

function render(element: ReactElement): string {
  return renderToStaticMarkup(element);
}

function snapshot(html: string): string {
  return createHash('sha256').update(normalize(html)).digest('hex');
}

test('rendered email snapshots match pre-consolidation output', () => {
  for (const [name, element] of Object.entries(cases)) {
    assert.equal(snapshot(render(element)), expectedSnapshots[name], name);
  }
});

test('preserves links, shell, and key content', () => {
  const welcome = render(cases.welcome);
  assert.match(welcome, /CEIVOICE SYSTEM/);
  assert.match(welcome, /Welcome to CEiVoice/);
  assert.match(welcome, /Ada Lovelace/);
  assert.match(welcome, /Active &amp; Ready/);
  assert.match(welcome, /© 2026 CEiVoice System\. All rights reserved\./);

  const reset = render(cases.resetPassword);
  assert.match(reset, /href="https:\/\/example\.test\/reset\?token=abc"/);
  assert.match(reset, /RESET PASSWORD/);

  const roleUpdated = render(cases.roleUpdatedAdmin);
  assert.match(roleUpdated, /href="https:\/\/example\.test\/admin\/tickets"/);
  assert.match(roleUpdated, /NEW ROLE/);
  assert.match(roleUpdated, /ADMIN/);

  const notification = render(cases.notification);
  assert.match(
    notification,
    /href="https:\/\/example\.test\/assignee\/tickets\/42"/
  );
  assert.match(notification, /Upcoming Ticket Deadline/);

  const newMessage = render(cases.newMessage);
  assert.match(newMessage, /href="https:\/\/example\.test\/tickets\/42"/);
  assert.match(newMessage, /Grace Hopper/);
  assert.match(
    newMessage,
    /&quot;Hello &lt;world&gt; &amp; &quot;quotes&quot;&quot;/
  );

  const ticketCreated = render(cases.ticketCreated);
  assert.match(ticketCreated, /href="https:\/\/example\.test\/tickets\/42"/);
  assert.match(ticketCreated, /TICKET ID/);
  assert.match(ticketCreated, /#42/);

  const ticketUpdate = render(cases.ticketUpdateFailed);
  assert.match(ticketUpdate, /href="https:\/\/example\.test\/tickets\/42"/);
  assert.match(ticketUpdate, /Ticket Marked as Failed/);
  assert.match(ticketUpdate, /Grace Hopper marked this ticket as failed\./);
});

test('email helpers own sender/subject literals and routes call them', () => {
  const emailHelpers = readFileSync(
    join(process.cwd(), 'src/lib/email.ts'),
    'utf8'
  );
  assert.doesNotMatch(emailHelpers, /EmailSenderOptions/);

  const roleHelper = emailHelpers.slice(
    emailHelpers.indexOf('export async function sendRoleUpdatedEmail'),
    emailHelpers.indexOf('export async function sendWelcomeEmail')
  );
  assert.match(roleHelper, /from: 'CEIVoice Admin <system@ceivoice\.com>'/);
  assert.match(roleHelper, /subject: 'Your CEIVoice Role Has Been Updated'/);

  const welcomeHelper = emailHelpers.slice(
    emailHelpers.indexOf('export async function sendWelcomeEmail')
  );
  assert.match(welcomeHelper, /from: 'CEiVoice Support <support@ceivoice\.com>'/);
  assert.match(welcomeHelper, /subject: 'Welcome to CEiVoice!'/);

  const registerRoute = readFileSync(
    join(process.cwd(), 'src/app/api/auth/register/route.ts'),
    'utf8'
  );
  assert.match(
    registerRoute,
    /sendWelcomeEmail\(email, full_name \|\| 'User', assignedRole\)/
  );
  assert.doesNotMatch(registerRoute, /CEiVoice Support <support@ceivoice\.com>/);
  assert.doesNotMatch(registerRoute, /Welcome to CEiVoice!/);

  const adminRoute = readFileSync(
    join(process.cwd(), 'src/app/api/admin/users/[id]/route.ts'),
    'utf8'
  );
  assert.match(
    adminRoute,
    /sendRoleUpdatedEmail\(\s*updatedUser\.email,\s*updatedUser\.full_name \|\| 'User',\s*role\s*\)/
  );
  assert.doesNotMatch(adminRoute, /CEIVoice Admin <system@ceivoice\.com>/);
  assert.doesNotMatch(adminRoute, /Your CEIVoice Role Has Been Updated/);
});
