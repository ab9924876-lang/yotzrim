// התראה מעוצבת במייל על כל פנייה חדשה מהאתר של יוצרים בשמחה.
// הקוד הזה רץ ב-Google Apps Script בחשבון הגוגל של העמותה, ושולח את המייל מהחשבון הזה.
// פריסה: Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.

var TO = 'yotzrimbesimcha@gmail.com';
var SITE = 'https://ab9924876-lang.github.io/yotzrim/';
var C = { ink: '#013678', blue: '#0175BE', orange: '#FFA205', pink: '#E8407D', green: '#4FA52C', bg: '#F3F7FC' };

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.company) return ok_(); // מלכודת לרובוטים
  var lead = {
    name: clip_(p.name, 80),
    phone: clip_(p.phone, 20),
    service: clip_(p.service, 60),
    message: clip_(p.message, 1000)
  };
  if (!lead.name || lead.phone.replace(/\D/g, '').length < 9) return ok_();

  // הגנה מהצפה: עד 40 מיילים בשעה
  var cache = CacheService.getScriptCache();
  var count = Number(cache.get('count') || 0);
  if (count >= 40) return ok_();
  cache.put('count', String(count + 1), 3600);

  MailApp.sendEmail({
    to: TO,
    subject: 'פנייה חדשה מהאתר: ' + lead.name + (lead.service ? ' · ' + lead.service : ''),
    htmlBody: html_(lead),
    body: 'פנייה חדשה מהאתר\nשם: ' + lead.name + '\nטלפון: ' + lead.phone + '\nבמה מדובר: ' + lead.service + '\nפרטים: ' + lead.message,
    name: 'האתר של יוצרים בשמחה'
  });
  return ok_();
}

function doGet() { return ok_(); }

function ok_() {
  return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
}

function clip_(v, n) { return String(v || '').trim().slice(0, n); }

function esc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function intl_(phone) {
  var d = String(phone).replace(/\D/g, '');
  if (d.indexOf('972') === 0) return d;
  if (d.charAt(0) === '0') d = d.slice(1);
  return '972' + d;
}

function btn_(href, label, bg, color) {
  return '<a href="' + href + '" style="display:inline-block;margin:4px;padding:13px 22px;border-radius:999px;background:' + bg +
    ';color:' + color + ';font-weight:800;font-size:16px;text-decoration:none;font-family:Arial,sans-serif">' + label + '</a>';
}

function row_(label, value) {
  if (!value) return '';
  return '<tr><td style="padding:12px 0;border-bottom:1px dashed #D5E0EE;color:#5A6B85;font-size:14px;width:110px;vertical-align:top">' + label +
    '</td><td style="padding:12px 0;border-bottom:1px dashed #D5E0EE;color:' + C.ink + ';font-size:17px;font-weight:700">' + value + '</td></tr>';
}

function html_(lead) {
  var when = Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd/MM/yyyy · HH:mm');
  var waText = encodeURIComponent('היי ' + lead.name + ', כאן עמותת יוצרים בשמחה. קיבלנו את הפנייה שלך מהאתר');
  return '' +
  '<div dir="rtl" style="margin:0;padding:24px 12px;background:' + C.bg + ';font-family:Arial,Helvetica,sans-serif">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 10px 30px rgba(1,54,120,.12)">' +
    '<tr><td style="height:6px;background:linear-gradient(90deg,' + C.orange + ',' + C.pink + ',' + C.blue + ',' + C.green + ');background-color:' + C.orange + '"></td></tr>' +
    '<tr><td style="padding:28px 28px 8px;text-align:center;background:' + C.ink + '">' +
      '<img src="' + SITE + 'assets/logo-full.png" width="96" alt="יוצרים בשמחה" style="display:inline-block;background:#fff;border-radius:18px;padding:8px">' +
      '<div style="margin-top:14px;display:inline-block;padding:6px 16px;border-radius:999px;background:' + C.orange + ';color:' + C.ink + ';font-size:13px;font-weight:800">פנייה חדשה מהאתר</div>' +
      '<h1 style="margin:14px 0 6px;color:#fff;font-size:28px;line-height:1.2">' + esc_(lead.name) + ' <span style="color:' + C.orange + '">רוצה לדבר איתכם</span></h1>' +
      '<p style="margin:0 0 22px;color:#C9D8F0;font-size:14px">' + when + '</p>' +
    '</td></tr>' +
    '<tr><td style="padding:22px 28px 6px">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
        row_('שם', esc_(lead.name)) +
        row_('טלפון', '<a href="tel:+' + intl_(lead.phone) + '" style="color:' + C.blue + ';text-decoration:none" dir="ltr">' + esc_(lead.phone) + '</a>') +
        row_('במה מדובר', lead.service ? '<span style="display:inline-block;padding:4px 12px;border-radius:999px;background:#FFF1DA;color:#8A4B00">' + esc_(lead.service) + '</span>' : '') +
        row_('פרטים', esc_(lead.message).replace(/\n/g, '<br>')) +
      '</table>' +
    '</td></tr>' +
    '<tr><td style="padding:18px 20px 8px;text-align:center">' +
      btn_('tel:+' + intl_(lead.phone), 'להתקשר עכשיו', C.ink, '#fff') +
      btn_('https://wa.me/' + intl_(lead.phone) + '?text=' + waText, 'לשלוח וואטסאפ', '#25D366', '#fff') +
    '</td></tr>' +
    '<tr><td style="padding:6px 20px 26px;text-align:center">' +
      '<a href="' + SITE + 'admin/" style="color:' + C.blue + ';font-size:15px;font-weight:700">לכל הפניות באזור הניהול ←</a>' +
    '</td></tr>' +
    '<tr><td style="padding:16px 28px;background:' + C.bg + ';text-align:center;color:#5A6B85;font-size:12px">' +
      'המייל נשלח אוטומטית מהטופס באתר של עמותת יוצרים בשמחה · ע"ר 580831154' +
    '</td></tr>' +
  '</table></div>';
}

// להרצה ידנית מתוך העורך: שולח מייל לדוגמה, וגם מבקש את ההרשאה בפעם הראשונה
function testEmail() {
  MailApp.sendEmail({ to: TO, subject: 'דוגמה: פנייה חדשה מהאתר', htmlBody: html_({ name: 'ישראל ישראלי (דוגמה)', phone: '050-1234567', service: 'הזמנת פעילות', message: 'מחפשים הפעלה לחנוכה במחלקת ילדים' }), name: 'האתר של יוצרים בשמחה' });
}
