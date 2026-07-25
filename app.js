const DRAFT_KEY = 'cc_registration_draft';
const form = document.getElementById('regForm');
// Passwords are deliberately excluded from the browser's saved registration draft.
const fields = ['name', 'email', 'phone', 'collegeIdNo', 'department', 'college', 'event'];
const events = window.CAMPUSCONNECT_EVENTS || [];

let idCardUploaded = false;
let idCardImageData = '';

function renderEventOptions() {
  const group = document.getElementById('eventGroup');
  if (!group) return;
  group.innerHTML = events.map((event) =>
    '<label class="event-option"><input type="radio" name="eventChoice" value="' + event.name + '" />' +
    '<span class="event-name">' + event.name + '</span><span class="event-meta-small">' + event.date + ' / ' + event.venue + '</span></label>'
  ).join('');
}

// scroll event: changes the navbar style and supports scroll reveal animations.
window.addEventListener('scroll', () => {
  const nav = document.getElementById('nav');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 60);
});

// Custom cursor and mouseover/mouseout events for interactive elements.
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', (e) => {
  mx = e.clientX;
  my = e.clientY;
  if (cursor) {
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
  }
});

function animateCursorRing() {
  if (!ring) return;
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top = ry + 'px';
  requestAnimationFrame(animateCursorRing);
}
animateCursorRing();

document.querySelectorAll('a, button, .reg-card, .side-card, .chip, .event-option').forEach((el) => {
  el.addEventListener('mouseover', () => document.body.classList.add('cursor-grow'));
  el.addEventListener('mouseout', () => document.body.classList.remove('cursor-grow'));
});

const ham = document.getElementById('hamburger');
function checkHam() {
  if (ham) ham.style.display = window.innerWidth < 768 ? 'block' : 'none';
}
checkHam();
window.addEventListener('resize', checkHam);

function closeMob() {
  const menu = document.getElementById('mob-menu');
  const button = document.getElementById('hamburger');
  menu.classList.remove('open');
  menu.setAttribute('aria-hidden', 'true');
  if (button) {
    button.setAttribute('aria-expanded', 'false');
    button.focus();
  }
}
window.closeMob = closeMob;

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMob();
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el) => observer.observe(el));

function getInterests() {
  return Array.from(document.querySelectorAll('#interestGroup input:checked')).map((input) => input.value);
}

function setFieldError(id, show) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('has-error', show);
}

function clearFieldError(id) {
  setFieldError(id, false);
}

function showFormMessage(message, type) {
  const messageEl = document.getElementById('formMessage');
  if (!messageEl) return;
  messageEl.textContent = message;
  messageEl.className = 'form-message ' + (type || '');
}

function saveDraft() {
  const data = {};
  fields.forEach((field) => {
    const el = document.getElementById(field);
    data[field] = el ? el.value : '';
  });
  data.interests = getInterests();
  data.city = document.getElementById('cityField').value;
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data));

  const dot = document.getElementById('draftDot');
  const status = document.getElementById('draftStatus');
  dot.style.background = 'var(--lime)';
  status.textContent = 'Draft saved locally - ' + new Date().toLocaleTimeString();
  setTimeout(() => { dot.style.background = 'rgba(0,229,255,.5)'; }, 600);
}

function selectEvent(eventName) {
  document.getElementById('event').value = eventName;
  document.querySelectorAll('.event-option').forEach((option) => {
    const input = option.querySelector('input');
    const active = input.value === eventName;
    input.checked = active;
    option.classList.toggle('active', active);
  });
  clearFieldError('f-event');
}

function restoreDraft() {
  const raw = localStorage.getItem(DRAFT_KEY);
  if (!raw) return;

  try {
    const data = JSON.parse(raw);
    fields.forEach((field) => {
      const el = document.getElementById(field);
      if (el && data[field]) el.value = data[field];
    });

    if (data.event) selectEvent(data.event);

    if (data.city) {
      document.getElementById('cityField').value = data.city;
      document.getElementById('geoStatus').textContent = 'Detected: ' + data.city + ' (restored from draft)';
      document.getElementById('geoStatus').classList.add('ok');
    }

    if (Array.isArray(data.interests)) {
      document.querySelectorAll('#interestGroup .chip').forEach((chip) => {
        const box = chip.querySelector('input');
        if (data.interests.includes(box.value)) {
          box.checked = true;
          chip.classList.add('active');
        }
      });
    }

    document.getElementById('draftStatus').textContent = 'Draft restored from your last visit.';
    document.getElementById('draftDot').style.background = 'var(--lime)';
  } catch (error) {
    localStorage.removeItem(DRAFT_KEY);
  }
}

document.querySelectorAll('#interestGroup .chip').forEach((chip) => {
  const box = chip.querySelector('input');
  chip.addEventListener('click', (e) => {
    e.preventDefault();
    box.checked = !box.checked;
    chip.classList.toggle('active', box.checked);
    saveDraft();
  });
  box.addEventListener('change', () => {
    chip.classList.toggle('active', box.checked);
    saveDraft();
  });
});

// input event: autosaves the registration draft while the student types.
form.addEventListener('input', saveDraft);

// focus and blur events: provide friendly field highlighting for viva demonstration.
document.querySelectorAll('#regForm input[type="text"], #regForm input[type="email"], #regForm input[type="password"]').forEach((input) => {
  input.addEventListener('focus', () => input.parentElement.classList.add('is-focused'));
  input.addEventListener('blur', () => input.parentElement.classList.remove('is-focused'));
});

function detectCity() {
  const statusEl = document.getElementById('geoStatus');
  if (!navigator.geolocation) {
    statusEl.textContent = 'Geolocation is not supported by this browser.';
    statusEl.className = 'geo-status err';
    return;
  }

  statusEl.textContent = 'Detecting your location...';
  statusEl.className = 'geo-status';

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const latitude = pos.coords.latitude;
    const longitude = pos.coords.longitude;
    let cityName = 'Lat ' + latitude.toFixed(2) + ', Lng ' + longitude.toFixed(2);

    try {
      const res = await fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + latitude + '&lon=' + longitude);
      const json = await res.json();
      cityName = json.address?.city || json.address?.town || json.address?.state_district || cityName;
    } catch (error) {
      // Coordinates are enough if reverse geocoding is unavailable.
    }

    document.getElementById('cityField').value = cityName;
    statusEl.textContent = 'Detected: ' + cityName;
    statusEl.className = 'geo-status ok';
    saveDraft();
  }, (err) => {
    const msgs = { 1: 'Permission denied.', 2: 'Position unavailable.', 3: 'Request timed out.' };
    statusEl.textContent = msgs[err.code] || 'Could not detect location.';
    statusEl.className = 'geo-status err';
  }, { timeout: 10000 });
}
window.detectCity = detectCity;

function handleIdUpload(e) {
  const file = e.target.files[0];
  const preview = document.getElementById('idPreview');
  const label = document.getElementById('idCardLabel');
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    label.textContent = 'Please upload an image file (JPG/PNG).';
    idCardUploaded = false;
    return;
  }

  const reader = new FileReader();
  reader.onload = (ev) => {
    preview.src = ev.target.result;
    preview.style.display = 'block';
    label.textContent = file.name + ' uploaded';
    idCardUploaded = true;
    idCardImageData = ev.target.result;
    clearFieldError('f-idcard');
  };
  reader.readAsDataURL(file);
}
window.handleIdUpload = handleIdUpload;

document.getElementById('idCard').addEventListener('change', handleIdUpload);

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateForm() {
  let valid = true;

  const name = document.getElementById('name').value.trim();
  setFieldError('f-name', !name);
  if (!name) valid = false;

  const email = document.getElementById('email').value.trim();
  const emailOk = email && isValidEmail(email);
  setFieldError('f-email', !emailOk);
  if (!emailOk) valid = false;

  const password = document.getElementById('password').value;
  const passwordOk = password.length >= 8;
  setFieldError('f-password', !passwordOk);
  if (!passwordOk) valid = false;

  const confirmationOk = password.length > 0 && password === document.getElementById('confirmPassword').value;
  setFieldError('f-confirmPassword', !confirmationOk);
  if (!confirmationOk) valid = false;

  const phone = document.getElementById('phone').value.trim();
  const phoneOk = /^[0-9]{10}$/.test(phone);
  setFieldError('f-phone', !phoneOk);
  if (!phoneOk) valid = false;

  const idNo = document.getElementById('collegeIdNo').value.trim();
  setFieldError('f-collegeId', !idNo);
  if (!idNo) valid = false;

  const department = document.getElementById('department').value.trim();
  setFieldError('f-department', !department);
  if (!department) valid = false;

  const college = document.getElementById('college').value.trim();
  setFieldError('f-college', !college);
  if (!college) valid = false;

  const eventVal = document.getElementById('event').value;
  setFieldError('f-event', !eventVal);
  if (!eventVal) valid = false;

  const interests = getInterests();
  setFieldError('f-interests', interests.length === 0);
  if (interests.length === 0) valid = false;

  setFieldError('f-idcard', !idCardUploaded);
  if (!idCardUploaded) valid = false;

  return valid;
}

function fireSuccessNotification(name, eventName) {
  if (!('Notification' in window)) return;

  Notification.requestPermission().then((permission) => {
    if (permission === 'granted') {
      new Notification('Registration Successful', {
        body: name + ', you are registered for ' + eventName + '. See you there!',
        tag: 'cc-registration'
      });
    }
  });
}

function playSuccessChime() {
  const chime = document.getElementById('successChime');
  if (!chime) return;
  chime.currentTime = 0;
  chime.play().catch(() => {});
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = words[i] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }

  ctx.fillText(line.trim(), x, y);
}

function drawQrPlaceholder(ctx, x, y, size) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = '#05060F';

  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      if ((row + col) % 2 === 0 || row === 0 || col === 0 || row === 6 || col === 6) {
        ctx.fillRect(x + col * 13 + 8, y + row * 13 + 8, 8, 8);
      }
    }
  }

  ctx.strokeStyle = 'rgba(0,229,255,0.7)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, size, size);
}

function generatePass(data) {
  const canvas = document.getElementById('passCanvas');
  canvas.width = 760;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  const selectedEvent = events.find((event) => event.name === data.event) || {};
  const registrationId = data.registrationId;
  const eventDate = selectedEvent.date || 'To be announced';
  const venue = selectedEvent.venue || 'Campus Auditorium';
  const generatedDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, '#05060F');
  bg.addColorStop(0.55, '#0D1117');
  bg.addColorStop(1, '#061a24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0047FF';
  ctx.fillRect(0, 0, canvas.width, 12);
  ctx.fillStyle = '#00E5FF';
  ctx.fillRect(0, 12, canvas.width, 4);

  ctx.strokeStyle = 'rgba(0,229,255,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.fillStyle = '#00E5FF';
  ctx.beginPath();
  ctx.arc(58, 62, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#05060F';
  ctx.font = 'bold 22px Outfit, sans-serif';
  ctx.fillText('CC', 42, 70);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px Outfit, sans-serif';
  ctx.fillText('CampusConnect', 100, 58);
  ctx.font = '12px Outfit, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText('OFFICIAL COLLEGE EVENT PASS', 102, 78);

  ctx.fillStyle = 'rgba(200,255,0,0.12)';
  ctx.fillRect(32, 105, 470, 1);

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '12px Outfit, sans-serif';
  ctx.fillText('STUDENT NAME', 42, 136);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px "Bebas Neue", Outfit, sans-serif';
  drawWrappedText(ctx, data.name.toUpperCase(), 42, 172, 410, 36);

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '12px Outfit, sans-serif';
  ctx.fillText('SELECTED EVENT', 42, 228);
  ctx.fillStyle = '#00E5FF';
  ctx.font = 'bold 24px Outfit, sans-serif';
  drawWrappedText(ctx, data.event, 42, 260, 410, 28);

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '12px Outfit, sans-serif';
  ctx.fillText('COLLEGE / DEPARTMENT', 42, 304);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px Outfit, sans-serif';
  drawWrappedText(ctx, data.college + ' / ' + data.department, 42, 326, 480, 18);

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '11px Outfit, sans-serif';
  ctx.fillText('REGISTRATION ID', 42, 350);
  ctx.fillText('EVENT DATE', 250, 350);
  ctx.fillText('VENUE', 390, 350);

  ctx.fillStyle = '#C8FF00';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(registrationId, 42, 376);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 15px Outfit, sans-serif';
  ctx.fillText(eventDate, 250, 376);
  drawWrappedText(ctx, venue, 390, 376, 170, 18);

  drawQrPlaceholder(ctx, 570, 110, 122);
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = '12px Outfit, sans-serif';
  ctx.fillText('QR PLACEHOLDER', 582, 252);

  if (idCardImageData) {
    const idImage = new Image();
    idImage.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(570, 282, 122, 72, 8);
      ctx.clip();
      ctx.drawImage(idImage, 570, 282, 122, 72);
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.font = '10px Outfit, sans-serif';
      ctx.fillText('COLLEGE ID', 600, 370);
      document.getElementById('downloadPassBtn').href = canvas.toDataURL('image/png');
    };
    idImage.src = idCardImageData;
  }

  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.font = '11px Outfit, sans-serif';
  ctx.fillText('Generated: ' + generatedDate + ' | Valid for one entry only.', 42, 404);

  canvas.style.display = 'block';
  document.getElementById('downloadPassBtn').href = canvas.toDataURL('image/png');
}

async function readJsonResponse(response) {
  const text = await response.text();

  if (!text) {
    throw new Error('The registration server returned an empty response');
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error('The /register route did not return JSON');
  }
}

function getRegisterUrl() {
  const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const isExpressPort = window.location.port === '3000';

  if (isLocalHost && !isExpressPort) {
    return 'http://localhost:3000/register';
  }

  return '/register';
}

async function submitRegistration() {
  const submitBtn = document.getElementById('submitBtn');
  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    password: document.getElementById('password').value,
    phone: document.getElementById('phone').value.trim(),
    department: document.getElementById('department').value.trim(),
    collegeIdNo: document.getElementById('collegeIdNo').value.trim(),
    college: document.getElementById('college').value.trim(),
    event: document.getElementById('event').value,
    interests: getInterests(),
    city: document.getElementById('cityField').value || 'Not detected'
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Registering...';
  showFormMessage('Sending registration to Express server...', '');

  try {
    if (window.location.protocol === 'file:') {
      throw new Error('Open this page from http://localhost:3000/register.html, not directly as a file');
    }

    const response = await fetch(getRegisterUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await readJsonResponse(response);

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Registration failed');
    }

    form.style.display = 'none';
    document.getElementById('successBox').style.display = 'block';
    document.getElementById('successText').textContent =
      data.name + ', ' + result.message + '. Your registration ID is ' + result.registrationId + '.';
    generatePass({ ...data, registrationId: result.registrationId });
    fireSuccessNotification(data.name, data.event);
    playSuccessChime();
    localStorage.removeItem(DRAFT_KEY);
  } catch (error) {
    showFormMessage(error.message + '. Start Express with npm start and open http://localhost:3000/register.html.', 'err');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Registration';
  }
}

// submit event: validates the form and sends POST /register to Express.
form.addEventListener('submit', (e) => {
  e.preventDefault();
  showFormMessage('', '');

  if (!validateForm()) {
    const firstError = document.querySelector('.has-error');
    if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  submitRegistration();
});

renderEventOptions();
// Bind generated event controls after rendering the shared event data.
document.querySelectorAll('#eventGroup .event-option').forEach((option) => {
  const input = option.querySelector('input');
  option.addEventListener('click', (e) => { e.preventDefault(); selectEvent(input.value); saveDraft(); });
  input.addEventListener('change', () => { selectEvent(input.value); saveDraft(); });
});
restoreDraft();
