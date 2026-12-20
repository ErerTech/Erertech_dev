import { COMPANY_CONFIG } from '../config/company';

export interface InquiryEmailField {
  label: string;
  value: string;
  multiline?: boolean;
}

export interface InquiryEmailInput {
  inquiryType: 'Contact Inquiry' | 'Project Inquiry';
  referenceId: string;
  submittedAt: Date;
  customerName: string;
  email: string;
  company?: string;
  phone?: string;
  requestedServices?: string[];
  projectTitle?: string;
  projectDetails?: string;
  projectGoals?: string;
  budget?: string;
  timeline?: string;
}

export interface BuiltNotificationEmail {
  subject: string;
  html: string;
  text: string;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

function sanitizeHeaderValue(value: string, maxLength = 160): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function formatSubmissionTimestamp(date: Date): {
  addisLocal: string;
  utcIso: string;
} {
  const utcIso = date.toISOString();
  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone: COMPANY_CONFIG.timezone,
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);

  return {
    addisLocal: `${formatted} EAT (UTC+03:00)`,
    utcIso,
  };
}

function collectProvidedFields(input: InquiryEmailInput): {
  contactFields: InquiryEmailField[];
  scopeFields: InquiryEmailField[];
  detailFields: InquiryEmailField[];
} {
  const contactFields: InquiryEmailField[] = [];
  const scopeFields: InquiryEmailField[] = [];
  const detailFields: InquiryEmailField[] = [];

  const pushIfPresent = (
    list: InquiryEmailField[],
    label: string,
    value?: string,
    multiline = false,
  ) => {
    const trimmed = value?.trim();
    if (trimmed) {
      list.push({ label, value: trimmed, multiline });
    }
  };

  pushIfPresent(contactFields, 'Customer Name', input.customerName);
  pushIfPresent(contactFields, 'Email', input.email);
  pushIfPresent(contactFields, 'Company', input.company);
  pushIfPresent(contactFields, 'Phone', input.phone);

  const services = (input.requestedServices ?? []).map((s) => s.trim()).filter(Boolean);
  if (services.length > 0) {
    scopeFields.push({ label: 'Requested Services', value: services.join(', ') });
  }
  pushIfPresent(scopeFields, 'Budget', input.budget);
  pushIfPresent(scopeFields, 'Timeline', input.timeline);

  pushIfPresent(detailFields, 'Project Title', input.projectTitle);
  pushIfPresent(detailFields, 'Project Details', input.projectDetails, true);
  pushIfPresent(detailFields, 'Business Objectives', input.projectGoals, true);

  return { contactFields, scopeFields, detailFields };
}

function renderHtmlRows(fields: InquiryEmailField[]): string {
  return fields
    .map((field) => {
      const escapedLabel = escapeHtml(field.label);
      const escapedValue = field.multiline
        ? escapeHtml(field.value).replace(/\n/g, '<br />')
        : escapeHtml(field.value);
      return `
        <tr>
          <td style="padding:12px 16px 12px 0;vertical-align:top;width:168px;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#656565;border-bottom:1px solid #E5E5E5;">
            ${escapedLabel}
          </td>
          <td style="padding:12px 0;vertical-align:top;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.6;color:#101010;border-bottom:1px solid #E5E5E5;word-break:break-word;">
            ${escapedValue}
          </td>
        </tr>`;
    })
    .join('');
}

function renderHtmlSection(heading: string, fields: InquiryEmailField[]): string {
  if (fields.length === 0) return '';
  return `
    <tr>
      <td style="padding:28px 32px 0 32px;">
        <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#C43D00;margin-bottom:10px;">
          ${escapeHtml(heading)}
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border-top:1px solid #101010;">
          ${renderHtmlRows(fields)}
        </table>
      </td>
    </tr>`;
}

export function buildInquiryEmail(input: InquiryEmailInput): BuiltNotificationEmail {
  const { addisLocal, utcIso } = formatSubmissionTimestamp(input.submittedAt);
  const { contactFields, scopeFields, detailFields } = collectProvidedFields(input);

  const safeType = sanitizeHeaderValue(input.inquiryType, 40);
  const safeRef = sanitizeHeaderValue(input.referenceId, 40);
  const safeName = sanitizeHeaderValue(input.customerName, 80);
  const safeTitle = input.projectTitle ? sanitizeHeaderValue(input.projectTitle, 70) : '';

  const subjectCore = safeTitle ? `${safeType}: ${safeTitle} — ${safeName}` : `${safeType} from ${safeName}`;
  const subject = `[${COMPANY_CONFIG.name} · ${safeRef}] ${subjectCore}`.slice(0, 180);

  const html = `<!doctype html>
<html lang="${escapeHtml(COMPANY_CONFIG.languageCode)}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F7F7F5;color:${COMPANY_CONFIG.brandColors.black};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F7F7F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;background-color:${COMPANY_CONFIG.brandColors.white};border:1px solid #E5E5E5;border-top:4px solid ${COMPANY_CONFIG.brandColors.orange};">
            <tr>
              <td style="padding:28px 32px 24px 32px;border-bottom:1px solid #E5E5E5;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;font-weight:700;letter-spacing:0.14em;color:#101010;">
                      ERER<span style="font-weight:400;">TECH</span>
                    </td>
                    <td align="right" style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;letter-spacing:0.1em;color:#656565;">
                      ${escapeHtml(safeRef)}
                    </td>
                  </tr>
                </table>
                <div style="margin-top:20px;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#C43D00;">
                  ${escapeHtml(input.inquiryType)}
                </div>
                <h1 style="margin:8px 0 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:24px;line-height:1.25;font-weight:600;color:#101010;">
                  New ${escapeHtml(input.inquiryType.toLowerCase())} received
                </h1>
                <p style="margin:10px 0 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:#656565;">
                  Reply directly to this email to respond to ${escapeHtml(input.customerName)}.
                </p>
              </td>
            </tr>
            ${renderHtmlSection('Contact Information', contactFields)}
            ${renderHtmlSection('Scope & Engagement', scopeFields)}
            ${renderHtmlSection('Details & Message', detailFields)}
            <tr>
              <td style="padding:28px 32px 32px 32px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F7F7F5;border:1px solid #E5E5E5;">
                  <tr>
                    <td style="padding:14px 16px;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;line-height:1.6;color:#656565;">
                      <div><strong style="color:#101010;">INQUIRY TYPE:</strong> ${escapeHtml(input.inquiryType)}</div>
                      <div><strong style="color:#101010;">SUBMITTED:</strong> ${escapeHtml(addisLocal)}</div>
                      <div><strong style="color:#101010;">UTC:</strong> ${escapeHtml(utcIso)}</div>
                      <div><strong style="color:${COMPANY_CONFIG.brandColors.black};">SOURCE:</strong> ${escapeHtml(COMPANY_CONFIG.domain)}</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textLines: string[] = [
    `${COMPANY_CONFIG.name.toUpperCase()} — ${input.inquiryType.toUpperCase()}`,
    `Reference: ${safeRef}`,
    `Submitted: ${addisLocal} (${utcIso})`,
    '',
  ];

  const appendTextSection = (title: string, fields: InquiryEmailField[]) => {
    if (fields.length === 0) return;
    textLines.push(title.toUpperCase());
    textLines.push('-'.repeat(title.length));
    for (const field of fields) {
      if (field.multiline) {
        textLines.push(`${field.label}:`);
        textLines.push(field.value);
      } else {
        textLines.push(`${field.label}: ${field.value}`);
      }
    }
    textLines.push('');
  };

  appendTextSection('Contact Information', contactFields);
  appendTextSection('Scope & Engagement', scopeFields);
  appendTextSection('Details & Message', detailFields);
  textLines.push('Reply directly to this email to respond to the sender.');

  return {
    subject,
    html,
    text: textLines.join('\n').trim(),
  };
}
