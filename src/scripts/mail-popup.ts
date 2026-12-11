// Prototype: emails are not sent (MAIL_MODE=stub); the API returns them and we show them here.
export type Mail = { to: string; subject: string; text: string };

export function showMails(mails: Mail[] | undefined) {
  if (!mails?.length) return;
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const dlg = document.createElement('dialog');
  dlg.className = 'mail-popup';
  dlg.innerHTML = `<p class="mail-badge">Prototype – email not sent</p>
    ${mails.map((m) => `<article class="mail">
      <p class="mail-head"><span>To:</span> ${esc(m.to)}<br><span>Subject:</span> <strong>${esc(m.subject)}</strong></p>
      <pre>${esc(m.text)}</pre></article>`).join('')}
    <form method="dialog"><button class="btn">OK</button></form>`;
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}
