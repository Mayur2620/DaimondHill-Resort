import { escapeHtml } from '../../utils/htmlEscape.js'

// Diamond Hill Resort brand colors, matching the public site's palette
// (frontend/src/styles/globals.css) — kept as plain hex since email clients
// don't reliably support CSS custom properties.
const COLOR_FOREST = '#0e1913'
const COLOR_GOLD = '#cda35d'
const COLOR_CREAM = '#f4efe4'
const COLOR_INK = '#1a1305'
const COLOR_CHARCOAL = '#2b2b28'
const COLOR_MUTED = '#6b6b63'
const COLOR_BORDER = '#e7e0d0'

// A single shared wrapper — inline styles only, table-based layout, ~600px
// wide — so the same look renders consistently across email clients rather
// than relying on a stylesheet many of them strip out.
export function renderEmailLayout({ title, previewText, bodyHtml }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:${COLOR_CREAM};font-family:Arial, Helvetica, sans-serif;">
${previewText ? `<span style="display:none;font-size:1px;color:${COLOR_CREAM};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${escapeHtml(previewText)}</span>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLOR_CREAM};padding:32px 16px;">
  <tr>
    <td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:8px;overflow:hidden;">
        <tr>
          <td style="background:${COLOR_FOREST};padding:28px 32px;text-align:center;">
            <div style="font-family:Georgia, 'Times New Roman', serif;font-size:22px;color:${COLOR_CREAM};letter-spacing:0.02em;">Diamond Hill Resort</div>
            <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:${COLOR_GOLD};margin-top:6px;">Koyana, Maharashtra</div>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;color:${COLOR_CHARCOAL};font-size:15px;line-height:1.65;">
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="background:${COLOR_CREAM};padding:18px 32px;text-align:center;font-size:12px;color:${COLOR_MUTED};border-top:1px solid ${COLOR_BORDER};">
            This is an automated message from Diamond Hill Resort, Koyana. Please do not reply directly to this email.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`
}

export function eyebrow(text) {
  return `<div style="font-size:11px;font-weight:bold;letter-spacing:0.18em;text-transform:uppercase;color:${COLOR_GOLD};margin-bottom:8px;">${escapeHtml(text)}</div>`
}

export function heading(text) {
  return `<h1 style="font-family:Georgia, 'Times New Roman', serif;font-size:24px;font-weight:normal;color:${COLOR_INK};margin:0 0 16px;">${escapeHtml(text)}</h1>`
}

export function paragraph(text) {
  return `<p style="margin:0 0 16px;color:${COLOR_CHARCOAL};font-size:15px;line-height:1.65;">${text}</p>`
}

// A muted callout box — used for the "not confirmed yet" notice and similar.
export function notice(text) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;"><tr><td style="background:${COLOR_CREAM};border:1px solid ${COLOR_BORDER};border-left:3px solid ${COLOR_GOLD};border-radius:4px;padding:14px 16px;font-size:13.5px;line-height:1.6;color:${COLOR_CHARCOAL};">${text}</td></tr></table>`
}

const STATUS_COLORS = {
  pending: { bg: '#fbf3e6', fg: '#9a6b1e' },
  confirmed: { bg: '#e9f4ee', fg: '#2f6f4e' },
  cancelled: { bg: '#fbebea', fg: '#a8433d' },
}

export function statusPill(label, tone = 'pending') {
  const colors = STATUS_COLORS[tone] || STATUS_COLORS.pending
  return `<span style="display:inline-block;padding:6px 16px;border-radius:999px;background:${colors.bg};color:${colors.fg};font-size:12px;font-weight:bold;letter-spacing:0.06em;text-transform:uppercase;">${escapeHtml(label)}</span>`
}

// A simple two-column details table — label / value rows.
export function detailTable(rows) {
  const rowsHtml = rows
    .filter((row) => row && row.value)
    .map(
      (row) => `<tr>
        <td style="padding:9px 0;border-bottom:1px solid ${COLOR_BORDER};font-size:12.5px;color:${COLOR_MUTED};width:38%;vertical-align:top;">${escapeHtml(row.label)}</td>
        <td style="padding:9px 0;border-bottom:1px solid ${COLOR_BORDER};font-size:14px;color:${COLOR_INK};font-weight:bold;vertical-align:top;">${row.value}</td>
      </tr>`,
    )
    .join('')

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">${rowsHtml}</table>`
}

export function button(label, href, variant = 'primary') {
  const isPrimary = variant === 'primary'
  const background = isPrimary ? COLOR_GOLD : 'transparent'
  const color = isPrimary ? COLOR_INK : COLOR_CHARCOAL
  const border = isPrimary ? COLOR_GOLD : '#c9c2ad'
  return `<a href="${escapeHtml(href)}" style="display:inline-block;padding:11px 22px;margin:4px 8px 4px 0;background:${background};color:${color};border:1px solid ${border};border-radius:4px;font-size:13px;font-weight:bold;letter-spacing:0.04em;text-decoration:none;">${escapeHtml(label)}</a>`
}

// Call / WhatsApp (/ Get Directions) row — only renders the actions that
// have a real value, so an unconfigured contact field never produces a
// broken link (tel:+, wa.me/?text=..., etc.).
export function contactActionsRow(contact, { includeDirections = false } = {}) {
  const buttons = []
  if (contact.contactPhoneRaw) {
    buttons.push(button('Call Resort', `tel:+${contact.contactPhoneRaw}`, 'outline'))
  }
  if (contact.contactWhatsapp) {
    const message = encodeURIComponent('Hello Diamond Hill Resort, I have a question about my booking.')
    buttons.push(button('WhatsApp Resort', `https://wa.me/${contact.contactWhatsapp}?text=${message}`, 'outline'))
  }
  if (includeDirections && contact.contactMapsUrl) {
    buttons.push(button('Get Directions', contact.contactMapsUrl, 'outline'))
  }
  if (buttons.length === 0) return ''
  return `<div style="margin-top:8px;">${buttons.join('')}</div>`
}
