// Guest emails (EN/ES/DE). Plain text plus a minimal HTML version.
import type { Booking, BookingData, Lang } from './logic';

export type Mail = { to: string; subject: string; text: string };
type Kind = 'requested' | 'confirmed' | 'expired';

const T: Record<Lang, Record<string, string>> = {
  en: {
    requested_subject: 'Your booking request {code} – Nova Choroní',
    confirmed_subject: 'Booking {code} confirmed – Nova Choroní',
    expired_subject: 'Booking request {code} expired – Nova Choroní',
    hello: 'Hello {name},',
    requested_intro: 'thank you for your booking request. Your booking code is:',
    requested_pay: 'To confirm the booking, please pay a deposit of US$ {deposit} ({pct}% of US$ {total}) within {hours} hours using one of the methods below. Please put the booking code {code} in the payment reference. The remaining US$ {rest} is paid in cash on arrival.',
    requested_note: 'The rooms are not reserved until we have received your payment. You will get a confirmation email.',
    confirmed_intro: 'we have received your deposit – your booking is confirmed:',
    confirmed_rest: 'Please pay the remaining US$ {rest} in cash on arrival. We look forward to welcoming you!',
    expired_intro: 'we have not received a payment for your booking request {code}, so it has expired. You are welcome to make a new request at any time.',
    stay: 'Stay', room: 'Room', code: 'Booking code', total: 'Total', deposit: 'Deposit', rest: 'On arrival (cash)',
    methods: 'Payment methods', questions: 'Questions? WhatsApp +58 412 453 9074', bye: 'Hostal Nova Colonial & Casa Nova',
  },
  es: {
    requested_subject: 'Su solicitud de reserva {code} – Nova Choroní',
    confirmed_subject: 'Reserva {code} confirmada – Nova Choroní',
    expired_subject: 'Solicitud de reserva {code} vencida – Nova Choroní',
    hello: 'Hola {name}:',
    requested_intro: 'gracias por su solicitud de reserva. Su código de reserva es:',
    requested_pay: 'Para confirmar la reserva, por favor pague un abono de US$ {deposit} ({pct}% de US$ {total}) dentro de {hours} horas con uno de los métodos indicados abajo. Indique el código {code} como referencia o concepto del pago. El resto, US$ {rest}, se paga en efectivo a la llegada.',
    requested_note: 'Las habitaciones no quedan reservadas hasta recibir su pago. Recibirá un correo de confirmación.',
    confirmed_intro: 'hemos recibido su abono – su reserva está confirmada:',
    confirmed_rest: 'Por favor pague el resto de US$ {rest} en efectivo a su llegada. ¡Le esperamos!',
    expired_intro: 'no hemos recibido el pago de su solicitud de reserva {code}, por lo que ha vencido. Puede hacer una nueva solicitud cuando quiera.',
    stay: 'Estadía', room: 'Habitación', code: 'Código de reserva', total: 'Total', deposit: 'Abono', rest: 'A la llegada (efectivo)',
    methods: 'Métodos de pago', questions: '¿Preguntas? WhatsApp +58 412 453 9074', bye: 'Hostal Nova Colonial & Casa Nova',
  },
  de: {
    requested_subject: 'Ihre Buchungsanfrage {code} – Nova Choroní',
    confirmed_subject: 'Buchung {code} bestätigt – Nova Choroní',
    expired_subject: 'Buchungsanfrage {code} abgelaufen – Nova Choroní',
    hello: 'Hallo {name},',
    requested_intro: 'vielen Dank für Ihre Buchungsanfrage. Ihr Buchungscode lautet:',
    requested_pay: 'Um die Buchung zu bestätigen, zahlen Sie bitte innerhalb von {hours} Stunden eine Anzahlung von US$ {deposit} ({pct} % von US$ {total}) über eine der unten genannten Zahlungsarten. Bitte geben Sie den Buchungscode {code} als Verwendungszweck an. Den Rest von US$ {rest} zahlen Sie bar bei Ankunft.',
    requested_note: 'Die Zimmer sind erst nach Eingang Ihrer Zahlung reserviert. Sie erhalten dann eine Bestätigung per E-Mail.',
    confirmed_intro: 'Ihre Anzahlung ist eingegangen – Ihre Buchung ist bestätigt:',
    confirmed_rest: 'Den Restbetrag von US$ {rest} zahlen Sie bitte bar bei Ankunft. Wir freuen uns auf Sie!',
    expired_intro: 'für Ihre Buchungsanfrage {code} ist keine Zahlung eingegangen, daher ist sie abgelaufen. Sie können jederzeit eine neue Anfrage stellen.',
    stay: 'Aufenthalt', room: 'Zimmer', code: 'Buchungscode', total: 'Gesamt', deposit: 'Anzahlung', rest: 'Bei Ankunft (bar)',
    methods: 'Zahlungsarten', questions: 'Fragen? WhatsApp +58 412 453 9074', bye: 'Hostal Nova Colonial & Casa Nova',
  },
};

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

/** Code shown to the guest: the shared base code for a multi-room request (ABC123-1, -2 → ABC123). */
export const groupCode = (bs: Booking[]) => (bs.length > 1 ? bs[0].code.split('-')[0] : bs[0].code);

export function guestMail(kind: Kind, booking: Booking | Booking[], data: BookingData): Mail {
  const bs = Array.isArray(booking) ? booking : [booking];
  const b = bs[0];
  const t = T[b.lang] ?? T.en;
  const total = bs.reduce((s, x) => s + x.total, 0), dep = bs.reduce((s, x) => s + x.deposit, 0);
  const code = groupCode(bs);
  const v = { code, name: b.name, total, deposit: dep, rest: total - dep, pct: data.depositPercent, hours: data.holdHours };
  const f = (k: string) => fill(t[k], v);
  const label = (x: Booking) => data.rooms.find((r) => r.id === x.room)?.label[x.lang] ?? x.room;
  const details = [
    `${t.code}: ${code}`,
    `${t.stay}: ${b.check_in} → ${b.check_out}`,
    ...bs.map((x) => `${t.room}: ${x.rooms > 1 ? x.rooms + ' × ' : ''}${label(x)}${bs.length > 1 ? ` (US$ ${x.total})` : ''}`),
    `${t.total}: US$ ${total}`,
    `${t.deposit}: US$ ${dep}`,
    `${t.rest}: US$ ${total - dep}`,
  ].join('\n');

  let body: string[];
  if (kind === 'requested') {
    const methods = data.paymentMethods.map((m) => `• ${m.name}: ${m.details}\n  ${m.note[b.lang] ?? m.note.en}`).join('\n');
    body = [f('requested_intro'), `\n    ${code}\n`, f('requested_pay'), '', details, '', `${t.methods}:`, methods, '', f('requested_note')];
  } else if (kind === 'confirmed') {
    body = [f('confirmed_intro'), '', details, '', f('confirmed_rest')];
  } else {
    body = [f('expired_intro')];
  }
  const text = [f('hello'), '', ...body, '', t.questions, '', t.bye].join('\n');
  return { to: b.email, subject: f(`${kind}_subject`), text };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export async function send(env: { EMAIL?: SendEmail; MAIL_FROM?: string; MAIL_REPLY_TO?: string }, mail: Mail): Promise<void> {
  if (!mail.to) return;
  if (!env.EMAIL || !env.MAIL_FROM) {
    console.log(`[mail disabled] to=${mail.to} subject=${mail.subject}\n${mail.text}`);
    return;
  }
  try {
    await env.EMAIL.send({
      from: { email: env.MAIL_FROM, name: 'Nova Choroní' },
      to: mail.to,
      ...(env.MAIL_REPLY_TO ? { replyTo: env.MAIL_REPLY_TO } : {}),
      subject: mail.subject,
      text: mail.text,
      html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;white-space:pre-wrap">${esc(mail.text)}</div>`,
    });
  } catch (e) {
    console.error('mail failed', mail.to, mail.subject, e);
  }
}
