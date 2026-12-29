function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
}

function formatRow(label, valueHtml) {
  return `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #e7dfd1;font-family:'Inter',system-ui,-apple-system,sans-serif;font-size:13px;color:#5c6960;width:36%;vertical-align:top;">
        ${escapeHtml(label)}
      </td>
      <td style="padding:10px 14px;border-bottom:1px solid #e7dfd1;font-family:'Inter',system-ui,-apple-system,sans-serif;font-size:14px;color:#111a13;font-weight:500;vertical-align:top;">
        ${valueHtml}
      </td>
    </tr>
  `;
}

function wrapEmailShell({ logoSrc, badge, badgeBg, badgeColor, heading, introHtml, rowsHtml, ctaLabel, ctaUrl, footerNote }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4ede0;font-family:'Inter',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111a13;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4ede0;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#fdfaf6;border:1px solid #e7dfd1;border-radius:16px;overflow:hidden;">
          <!-- Brand Header -->
          <tr>
            <td style="background-color:#1a2e20;padding:24px 32px;border-bottom:3px solid #b08d57;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="vertical-align:middle;padding-right:12px;">
                          <img src="${escapeHtml(logoSrc)}" alt="Nivasa" width="36" height="36" style="display:block;width:36px;height:36px;border-radius:8px;" />
                        </td>
                        <td style="vertical-align:middle;">
                          <div style="font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif;font-size:26px;line-height:1.1;color:#fdfaf6;letter-spacing:0.02em;">Nivasa</div>
                          <div style="font-family:'Inter',system-ui,sans-serif;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#b08d57;margin-top:2px;">Quiet-Luxury Sanctuaries</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px 32px 24px 32px;">
              <div style="display:inline-block;background-color:${badgeBg};color:${badgeColor};font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;padding:6px 12px;border-radius:999px;margin-bottom:16px;">
                ${escapeHtml(badge)}
              </div>
              <h1 style="margin:0 0 12px 0;font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;font-weight:500;color:#1a2e20;">
                ${escapeHtml(heading)}
              </h1>
              <div style="font-size:15px;line-height:1.65;color:#111a13;margin-bottom:24px;">
                ${introHtml}
              </div>

              <!-- Details Table -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4ede0;border:1px solid #e7dfd1;border-radius:12px;overflow:hidden;margin-bottom:28px;">
                ${rowsHtml}
              </table>

              <!-- CTA -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="border-radius:999px;background-color:#1a2e20;">
                    <a href="${escapeHtml(ctaUrl)}" target="_blank" style="display:inline-block;padding:13px 26px;font-family:'Inter',system-ui,sans-serif;font-size:14px;font-weight:500;color:#fdfaf6;text-decoration:none;border-radius:999px;">
                      ${escapeHtml(ctaLabel)} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f4ede0;padding:20px 32px;border-top:1px solid #e7dfd1;font-size:12px;line-height:1.6;color:#5c6960;">
              <div style="color:#1a2e20;font-weight:600;margin-bottom:4px;">Nivasa Concierge</div>
              <div>${escapeHtml(footerNote)}</div>
              <div style="margin-top:6px;">concierge@nivasa.com &nbsp;&bull;&nbsp; +91 9712925916</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildInquiryEmails(booking, { logoSrc, siteUrl }) {
  const cleanSiteUrl = String(siteUrl || 'https://stay-nest-psi-navy.vercel.app').replace(/\/+$/, '');
  const guestName = booking.guest?.name || 'Guest';
  const guestPhone = booking.guest?.phone || 'Not provided';
  const nightsLabel = booking.nights ? ` (${booking.nights} night${booking.nights > 1 ? 's' : ''})` : '';
  const roomsLabel = `${booking.roomsCount} room${booking.roomsCount > 1 ? 's' : ''}`;

  const guestRows = [
    formatRow('Inquiry Reference', `<span style="color:#1a2e20;font-weight:700;">${escapeHtml(booking.ref)}</span>`),
    formatRow('Property', escapeHtml(booking.hotelName)),
    formatRow('Suite', `${escapeHtml(booking.room)} &bull; ${escapeHtml(roomsLabel)}`),
    formatRow('Stay Dates', `${escapeHtml(booking.checkIn)} &rarr; ${escapeHtml(booking.checkOut)}${escapeHtml(nightsLabel)}`),
    formatRow('Guest Name', escapeHtml(guestName)),
    formatRow('Phone', escapeHtml(guestPhone)),
    formatRow('Email', escapeHtml(booking.userEmail)),
    booking.remark ? formatRow('Special Notes', escapeHtml(booking.remark)) : '',
  ].join('');

  const adminRows = [
    formatRow('Inquiry Reference', `<span style="color:#1a2e20;font-weight:700;">${escapeHtml(booking.ref)}</span>`),
    formatRow('Guest Name', escapeHtml(guestName)),
    formatRow('Guest Email', `<a href="mailto:${escapeHtml(booking.userEmail)}" style="color:#1a2e20;text-decoration:underline;">${escapeHtml(booking.userEmail)}</a>`),
    formatRow('Guest Phone', `<a href="tel:${escapeHtml(guestPhone)}" style="color:#1a2e20;text-decoration:none;">${escapeHtml(guestPhone)}</a>`),
    formatRow('Property', escapeHtml(booking.hotelName)),
    formatRow('Suite Requested', `${escapeHtml(booking.room)} &bull; ${escapeHtml(roomsLabel)}`),
    formatRow('Check-in / Out', `${escapeHtml(booking.checkIn)} &rarr; ${escapeHtml(booking.checkOut)}${escapeHtml(nightsLabel)}`),
    booking.remark ? formatRow('Guest Notes', escapeHtml(booking.remark)) : '',
  ].join('');

  const guestSubject = `Your Inquiry Has Been Received (${booking.ref}) — ${booking.room}`;
  const adminSubject = `[New Inquiry] ${booking.ref} — ${guestName} (${booking.room})`;

  const guestHtml = wrapEmailShell({
    logoSrc,
    badge: 'Inquiry Received',
    badgeBg: '#f0e6d0',
    badgeColor: '#1a2e20',
    heading: 'Your Inquiry Has Been Received Successfully',
    introHtml: `
      <p style="margin:0 0 10px 0;">Dear ${escapeHtml(guestName)},</p>
      <p style="margin:0;">Thank you for reaching out to <strong>${escapeHtml(booking.hotelName)}</strong>. Your room inquiry has been received successfully, and our concierge team will contact you shortly with confirmation details.</p>
    `,
    rowsHtml: guestRows,
    ctaLabel: 'Explore Nivasa Properties',
    ctaUrl: `${cleanSiteUrl}/hotels`,
    footerNote: 'Thank you for choosing Nivasa. If you have any immediate questions, simply reply to this email or call our concierge desk.',
  });

  const adminHtml = wrapEmailShell({
    logoSrc,
    badge: 'Admin Alert · New Inquiry',
    badgeBg: '#1a2e20',
    badgeColor: '#f0e6d0',
    heading: 'New Room Inquiry Received',
    introHtml: `
      <p style="margin:0;">A new room inquiry has been submitted on <strong>Nivasa</strong>. You can reply directly to this email to respond to <strong>${escapeHtml(guestName)}</strong>.</p>
    `,
    rowsHtml: adminRows,
    ctaLabel: 'Open Admin Panel',
    ctaUrl: `${cleanSiteUrl}/admin`,
    footerNote: 'Automated inquiry alert from Nivasa Hotel OS.',
  });

  return { guestSubject, guestHtml, adminSubject, adminHtml };
}
