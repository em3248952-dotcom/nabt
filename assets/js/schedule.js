/* حاسبة موعد الري + ملف تقويم (.ics) يعمل داخل المتصفح */
(function () {
  var form = document.getElementById('sc-form');
  if (!form) return;

  var BASE = { 'الزنبق': 6, 'البوتس': 8, 'الألوفيرا': 16, 'الصبار': 24, 'الفيكس': 8, 'السنسيفيريا': 18, 'الريحان': 3, 'الدراسينا': 12 };
  var out = document.getElementById('sc-out');

  function compute(plant, season, pot, light) {
    var d = BASE[plant] || 7;
    if (season === 'صيف') d *= 0.75;
    if (season === 'شتاء') d *= 1.3;
    if (pot === 'صغير') d *= 0.85;
    if (pot === 'كبير') d *= 1.15;
    if (light === 'ساطع') d *= 0.9;
    if (light === 'منخفض') d *= 1.2;
    return Math.max(2, Math.round(d));
  }

  function nextDates(days, count) {
    var arr = [], d = new Date();
    for (var i = 1; i <= count; i++) { var x = new Date(d.getTime() + i * days * 86400000); arr.push(x); }
    return arr;
  }

  function fmt(d) {
    return d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function ics(dates, plant) {
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function stamp(d) {
      return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T080000Z';
    }
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NABT//Watering//AR', 'CALSCALE:GREGORIAN'];
    dates.forEach(function (d) {
      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + d.getTime() + '-nabt@local');
      lines.push('DTSTAMP:' + stamp(new Date()));
      lines.push('DTSTART:' + stamp(d));
      lines.push('DTEND:' + stamp(new Date(d.getTime() + 20 * 60000)));
      lines.push('SUMMARY:ريّ ' + plant);
      lines.push('DESCRIPTION:تذكير ريّ من موقع نَبْت');
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var plant = document.getElementById('sc-plant').value;
    var season = document.getElementById('sc-season').value;
    var pot = document.getElementById('sc-pot').value;
    var light = document.getElementById('sc-light').value;
    var days = compute(plant, season, pot, light);
    var dates = nextDates(days, 4);

    var rows = dates.map(function (d, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + fmt(d) + '</td><td>صباحاً</td></tr>';
    }).join('');

    out.innerHTML =
      '<h3>خطة الري المقترحة</h3>' +
      '<p class="big">كل ' + days + ' أيام</p>' +
      '<p style="color:var(--muted);margin:0">' + plant + ' — ' + season + ' — أصيص ' + pot + ' — ضوء ' + light + '</p>' +
      '<table><thead><tr><th>#</th><th>اليوم</th><th>الوقت</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">' +
      '<button class="btn btn-primary btn-small" id="sc-ics" type="button">تنزيل المواعيد إلى التقويم</button>' +
      '</div>' +
      '<p style="font-size:13px;color:var(--muted);margin:12px 0 0">الأرقام إرشادية وتتغير بحسب حرارة المنزل ونوع التربة وحجم الأصيص.</p>';

    var btn = document.getElementById('sc-ics');
    if (btn) {
      btn.addEventListener('click', function () {
        var blob = new Blob([ics(dates, plant)], { type: 'text/calendar;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'مواعيد-الري-' + plant + '.ics';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      });
    }
  });
})();
