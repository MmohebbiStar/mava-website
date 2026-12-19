(() => {
  const languageButton = document.getElementById('language');
  const menuButton = document.getElementById('menuToggle');
  const nav = document.getElementById('navLinks');
  const form = document.getElementById('bookingForm');
  const message = document.getElementById('formMessage');
  const toast = document.getElementById('toast');
  const timeButtons = [...document.querySelectorAll('.time-slot')];
  let lang = 'fa';
  let selectedTime = '';
  let activeQuote = 0;
  let toastTimer;

  const quotes = [
    { fa: 'در جلسات احساس کردم واقعاً شنیده می‌شوم. آرام‌آرام توانستم چیزهایی را که مدت‌ها در ذهنم بود، واضح‌تر ببینم.', en: "I felt genuinely heard in our sessions. Gradually, I could see more clearly the things I'd been carrying for a long time.", roleFa: 'مراجع مشاوره فردی', roleEn: 'Individual counseling client' },
    { fa: 'فضای امن و بدون قضاوت کمک کرد با آرامش درباره چیزهایی حرف بزنم که گفتنشان برایم آسان نبود.', en: 'A safe, non-judgmental space helped me talk about things that had never felt easy to say.', roleFa: 'مراجع مشاوره آنلاین', roleEn: 'Online counseling client' },
    { fa: 'کمک کرد مسئله‌ها را از زاویه تازه‌ای ببینم و قدم‌های کوچک و عملی برای خودم پیدا کنم.', en: 'It helped me see things from a new angle and find small, practical steps that felt right for me.', roleFa: 'مراجع مشاوره زوجی', roleEn: 'Couples counseling client' }
  ];

  const calendarTitle = document.getElementById('calendarTitle');
  const calendarWeekdays = document.getElementById('calendarWeekdays');
  const calendarDays = document.getElementById('calendarDays');
  const selectedDateLabel = document.getElementById('selectedDateLabel');
  const bookingDateInput = document.getElementById('bookingDate');
  const today = atNoon(new Date());
  let selectedDate = addDays(today, 1);
  let calendarViewDate = new Date(selectedDate);

  // Demo-only reserved slots. Replace this map with live availability from the booking backend.
  const demoBookedSlots = new Map([
    [dateKey(addDays(today, 2)), ['09:00', '11:30']],
    [dateKey(addDays(today, 4)), ['14:00']],
    [dateKey(addDays(today, 6)), ['17:30']]
  ]);
  const weekdayFa = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  const weekdayEn = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const timeValues = ['09:00', '11:30', '14:00', '17:30'];

  function atNoon(date) {
    const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    return copy;
  }
  function addDays(date, amount) {
    const copy = atNoon(date);
    copy.setDate(copy.getDate() + amount);
    return copy;
  }
  function dateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function calendarParts(date) {
    const locale = lang === 'fa' ? 'fa-IR-u-ca-persian-nu-latn' : 'en-GB-u-ca-gregory-nu-latn';
    const parts = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date);
    const value = Object.fromEntries(parts.filter(part => part.type !== 'literal').map(part => [part.type, Number(part.value)]));
    return value;
  }
  function sameCalendarMonth(a, b) {
    const pa = calendarParts(a); const pb = calendarParts(b);
    return pa.year === pb.year && pa.month === pb.month;
  }
  function startOfCalendarMonth(date) {
    let start = atNoon(date);
    for (let i = 0; i < 35; i++) {
      const previous = addDays(start, -1);
      if (!sameCalendarMonth(previous, date)) break;
      start = previous;
    }
    return start;
  }
  function calendarDayText(date) {
    const day = calendarParts(date).day;
    return new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-GB').format(day);
  }
  function formatLongDate(date) {
    const locale = lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB';
    return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  }
  function renderCalendar() {
    if (!calendarTitle || !calendarDays) return;
    const monthLocale = lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB';
    calendarTitle.textContent = new Intl.DateTimeFormat(monthLocale, { year: 'numeric', month: 'long' }).format(calendarViewDate);
    const labels = lang === 'fa' ? weekdayFa : weekdayEn;
    calendarWeekdays.innerHTML = labels.map(label => `<span>${label}</span>`).join('');
    const monthStart = startOfCalendarMonth(calendarViewDate);
    const firstWeekday = lang === 'fa' ? (monthStart.getDay() + 1) % 7 : (monthStart.getDay() + 6) % 7;
    const dates = [];
    let cursor = new Date(monthStart);
    while (sameCalendarMonth(cursor, monthStart)) {
      dates.push(new Date(cursor));
      cursor = addDays(cursor, 1);
    }
    const cells = Array.from({ length: firstWeekday }, () => '<span class="calendar-empty" aria-hidden="true"></span>');
    dates.forEach(date => {
      const key = dateKey(date);
      const reserved = demoBookedSlots.get(key) || [];
      const isPast = dateKey(date) < dateKey(today);
      const isSelected = selectedDate && dateKey(selectedDate) === key;
      const full = reserved.length >= timeValues.length;
      const classes = ['calendar-day', isSelected ? 'is-selected' : '', dateKey(date) === dateKey(today) ? 'is-today' : '', reserved.length ? 'has-booked' : '', isPast || full ? 'is-unavailable' : ''].filter(Boolean).join(' ');
      const aria = `${formatLongDate(date)}${reserved.length ? (lang === 'fa' ? '؛ ساعت رزروشده دارد' : '; has booked times') : ''}`;
      cells.push(`<button type="button" role="gridcell" class="${classes}" data-date="${key}" aria-label="${aria}" ${isPast || full ? 'disabled' : ''}>${calendarDayText(date)}</button>`);
    });
    const remainder = cells.length % 7;
    if (remainder) for (let i = 0; i < 7 - remainder; i++) cells.push('<span class="calendar-empty" aria-hidden="true"></span>');
    calendarDays.innerHTML = cells.join('');
    calendarDays.querySelectorAll('.calendar-day:not(:disabled)').forEach(button => {
      button.addEventListener('click', () => chooseDate(button.dataset.date));
    });
    if (selectedDateLabel) selectedDateLabel.textContent = selectedDate ? formatLongDate(selectedDate) : (lang === 'fa' ? 'تاریخی انتخاب نشده' : 'No date selected');
    if (bookingDateInput) bookingDateInput.value = selectedDate ? dateKey(selectedDate) : '';
  }
  function chooseDate(key) {
    const [year, month, day] = key.split('-').map(Number);
    selectedDate = atNoon(new Date(year, month - 1, day));
    calendarViewDate = new Date(selectedDate);
    selectedTime = '';
    timeButtons.forEach(button => button.classList.remove('active'));
    renderCalendar();
    renderTimeSlots();
  }
  function renderTimeSlots() {
    timeButtons.forEach(button => {
      const time = button.dataset.time || button.textContent.trim();
      button.dataset.time = time;
      const booked = selectedDate && (demoBookedSlots.get(dateKey(selectedDate)) || []).includes(time);
      button.disabled = !selectedDate || Boolean(booked);
      button.classList.toggle('is-booked', Boolean(booked));
      button.classList.toggle('active', !booked && selectedTime === time);
      button.dataset.bookedLabel = lang === 'fa' ? 'رزرو شده' : 'BOOKED';
      button.setAttribute('aria-label', booked ? `${time} — ${lang === 'fa' ? 'رزرو شده' : 'booked'}` : time);
    });
  }
  document.getElementById('calendarPrev')?.addEventListener('click', () => {
    calendarViewDate = startOfCalendarMonth(addDays(startOfCalendarMonth(calendarViewDate), -1));
    renderCalendar();
  });
  document.getElementById('calendarNext')?.addEventListener('click', () => {
    calendarViewDate = startOfCalendarMonth(addDays(startOfCalendarMonth(calendarViewDate), 35));
    renderCalendar();
  });

  function setLanguage(next) {
    lang = next;
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'fa' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-fa][data-en]').forEach((node) => {
      node.textContent = node.dataset[next];
    });
    languageButton.textContent = next === 'fa' ? 'EN' : 'FA';
    document.title = next === 'fa' ? 'ماوا | روان‌شناسی و مشاوره' : 'Mava | Counseling';
    const description = next === 'fa'
      ? 'ماوا فضایی امن برای مشاورهٔ فردی، زوجی و خانواده، به‌صورت حضوری و آنلاین؛ با احترام به نیازها و انتخاب‌های شما.'
      : 'Mava offers individual, couples, and family counseling in person and online, with care shaped around your needs and choices.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', next === 'fa' ? 'fa_IR' : 'en_US');
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
    renderQuote();
    renderPricingMode();
    renderCalendar();
    renderTimeSlots();
  }

  function renderQuote() {
    const quote = quotes[activeQuote];
    document.getElementById('testimonialText').textContent = quote[lang];
    document.getElementById('testimonialName').textContent = lang === 'fa' ? quote.roleFa : quote.roleEn;
  }

  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  }

  languageButton.addEventListener('click', () => setLanguage(lang === 'fa' ? 'en' : 'fa'));
  menuButton.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => nav.classList.remove('open')));

  timeButtons.forEach((button) => button.addEventListener('click', () => {
    timeButtons.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    selectedTime = button.dataset.time || button.textContent.trim();
  }));

  document.getElementById('prevQuote').addEventListener('click', () => {
    activeQuote = (activeQuote + quotes.length - 1) % quotes.length;
    renderQuote();
  });
  document.getElementById('nextQuote').addEventListener('click', () => {
    activeQuote = (activeQuote + 1) % quotes.length;
    renderQuote();
  });

  // Use localized inline validation instead of browser-native messages,
  // whose language follows the browser and can remain English on Persian pages.
  form.querySelectorAll('[required]').forEach((field) => {
    field.addEventListener('input', () => {
      if (field.value.trim()) field.removeAttribute('aria-invalid');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const missingField = [...form.querySelectorAll('[required]')].find((field) => !field.value.trim());
    if (missingField) {
      const text = lang === 'fa'
        ? (missingField.name === 'name' ? 'لطفاً نام و نام خانوادگی را وارد کنید.' : 'لطفاً شماره تماس را وارد کنید.')
        : (missingField.name === 'name' ? 'Please enter your name.' : 'Please enter your phone number.');
      missingField.setAttribute('aria-invalid', 'true');
      message.textContent = text;
      showToast(text);
      missingField.focus();
      return;
    }
    if (!selectedTime) {
      const text = lang === 'fa' ? 'لطفاً یک روز و ساعت آزاد انتخاب کنید.' : 'Please choose an available date and time.';
      message.textContent = text;
      showToast(text);
      return;
    }
    const chosenDateText = selectedDate ? formatLongDate(selectedDate) : '';
    message.textContent = lang === 'fa'
      ? `درخواست آزمایشی شما برای ${chosenDateText}، ساعت ${selectedTime} آماده است؛ هنوز به سامانه‌ای ارسال یا ذخیره نمی‌شود.`
      : `Your demo request for ${chosenDateText} at ${selectedTime} is ready; it has not been sent or saved.`;
    showToast(lang === 'fa' ? 'این فرم نمایشی است؛ نوبتی ثبت نشد.' : 'Demo form only; no appointment was booked.');
  });

  // Glass pricing service mode switch and booking hand-off
  let pricingMode = 'inperson';
  const modeButtons = [...document.querySelectorAll('.pricing-mode')];
  const modeNotes = [...document.querySelectorAll('.mode-note')];
  function renderPricingMode() {
    modeNotes.forEach((node) => {
      const key = `${pricingMode}${lang === 'fa' ? 'Fa' : 'En'}`;
      if (node.dataset[key]) node.textContent = node.dataset[key];
    });
    modeButtons.forEach((button) => {
      const active = button.dataset.mode === pricingMode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('.pricing-cta').forEach((link) => {
      link.dataset.session = pricingMode;
    });
  }
  modeButtons.forEach((button) => button.addEventListener('click', () => {
    pricingMode = button.dataset.mode === 'online' ? 'online' : 'inperson';
    renderPricingMode();
  }));
  document.querySelectorAll('.pricing-cta').forEach((link) => link.addEventListener('click', () => {
    const kind = document.querySelector('select[name="kind"]');
    if (kind) kind.value = link.dataset.session || pricingMode;
  }));

  // Subtle pointer-driven tilt and glass glare on desktop; no motion on touch/reduced-motion.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) {
    document.querySelectorAll('.pricing-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty('--ry', `${(x - 0.5) * 7}deg`);
        card.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
        card.style.setProperty('--px', `${x * 100}%`);
        card.style.setProperty('--py', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--px', '50%');
        card.style.setProperty('--py', '50%');
      });
    });
  }
  renderPricingMode();
  renderCalendar();
  renderTimeSlots();
})();
