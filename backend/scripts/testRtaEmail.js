const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');

const EMAIL_USER = process.env.RTA_EMAIL_USER;
const EMAIL_PASS = process.env.RTA_EMAIL_APP_PASSWORD;

if (!EMAIL_USER || !EMAIL_PASS) {
  console.error(
    'Missing RTA_EMAIL_USER or RTA_EMAIL_APP_PASSWORD in backend/.env'
  );
  process.exit(1);
}

const REPORT_QUERIES = [
  { label: 'CAMS WBR2', criteria: { subject: 'WBR2' } },
  { label: 'KFintech WBMST', criteria: { subject: 'WBMST' } },
  { label: 'KFintech WBTRN', criteria: { subject: 'WBTRN' } },
  { label: 'KFintech WSREG', criteria: { subject: 'WSREG' } },
];

function extractLinks(text = '', html = '') {
  const combined = `${text}\n${html}`;
  const matches = combined.match(/https?:\/\/[^\s"'<>]+/gi) || [];
  const unique = [...new Set(matches)];
  // Mask query strings so any one-time tokens are not printed in full
  return unique.map((rawUrl) => {
    try {
      const parsed = new URL(rawUrl);
      return `${parsed.origin}${parsed.pathname}${parsed.search ? '?<query>' : ''}`;
    } catch {
      return rawUrl;
    }
  });
}

async function inspectLatestMatch(client, { label, criteria }) {
  console.log(`\n=== ${label} ===`);
  const uids = await client.search(criteria, { uid: true });

  if (!uids || uids.length === 0) {
    console.log('No matching emails found in INBOX.');
    return;
  }

  const latestUid = uids[uids.length - 1];
  console.log(`Found ${uids.length} match(es). Inspecting latest UID: ${latestUid}`);

  const msg = await client.fetchOne(latestUid, { source: true }, { uid: true });
  if (!msg || !msg.source) {
    console.log('Could not fetch message source.');
    return;
  }

  const parsed = await simpleParser(msg.source);
  console.log(`Subject : ${parsed.subject || '(none)'}`);
  console.log(`From    : ${parsed.from?.text || '(unknown)'}`);
  console.log(`Date    : ${parsed.date ? parsed.date.toISOString() : '(unknown)'}`);

  const attachments = parsed.attachments || [];
  if (attachments.length === 0) {
    console.log('Attachments: None');
  } else {
    console.log(`Attachments (${attachments.length}):`);
    for (const att of attachments) {
      console.log(
        `  - ${att.filename || '(unnamed)'} | ${att.contentType} | ${att.size} bytes`
      );
    }
  }

  const links = extractLinks(parsed.text || '', parsed.html || '');
  if (links.length > 0) {
    console.log(`Links found (${links.length}):`);
    for (const link of links.slice(0, 10)) {
      console.log(`  - ${link}`);
    }
  }

  const textPreview = (parsed.text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
  if (textPreview) {
    console.log(`Body preview: ${textPreview}`);
  }
}

async function main() {
  const client = new ImapFlow({
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
    logger: false,
  });

  try {
    console.log(`Connecting to imap.gmail.com as ${EMAIL_USER}...`);
    await client.connect();
    console.log('Connected successfully.');

    const lock = await client.getMailboxLock('INBOX');
    try {
      for (const query of REPORT_QUERIES) {
        await inspectLatestMatch(client, query);
      }
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
    console.log('\nDisconnected.');
  }
}

main().catch((err) => {
  console.error('IMAP inspection failed:', err.message);
  process.exit(1);
});
