/* ============================================================
   DENTPRENEURS AI RECEPTIONIST — Chat Engine
   ============================================================ */

'use strict';

// ── State ────────────────────────────────────────────────────
const state = {
  step: 'welcome',
  flow: null,
  lead: {
    name: '', phone: '', email: '',
    interest: '', concern: '', timeline: '',
    preferredTime: '', type: '', status: ''
  }
};

// ── DOM refs ────────────────────────────────────────────────
const messagesEl   = document.getElementById('chatMessages');
const optionsEl    = document.getElementById('chatOptions');
const inputEl      = document.getElementById('chatInput');
const sendBtn      = document.getElementById('chatSend');
const resetBtn     = document.getElementById('chatReset');
const alertBox     = document.getElementById('alertBox');

// Lead panel fields
const fName        = document.getElementById('fName');
const fPhone       = document.getElementById('fPhone');
const fEmail       = document.getElementById('fEmail');
const fInterest    = document.getElementById('fInterest');
const fConcern     = document.getElementById('fConcern');
const fTimeline    = document.getElementById('fTimeline');
const fPrefTime    = document.getElementById('fPrefTime');
const fType        = document.getElementById('fType');
const fStatus      = document.getElementById('fStatus');
const leadBadge    = document.getElementById('leadBadge');

// ── Helpers ──────────────────────────────────────────────────
function now() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function scrollBottom() {
  setTimeout(() => { messagesEl.scrollTop = messagesEl.scrollHeight; }, 80);
}

function clearOptions() {
  optionsEl.innerHTML = '';
  optionsEl.style.display = 'none';
}

function showOptions(opts) {
  clearOptions();
  optionsEl.style.display = 'flex';
  opts.forEach(o => {
    const btn = document.createElement('button');
    btn.className = 'quick-btn';
    btn.innerHTML = `<span class="qi">${o.icon || '→'}</span>${o.label}`;
    btn.addEventListener('click', () => handleOption(o));
    optionsEl.appendChild(btn);
  });
  scrollBottom();
}

function appendMsg(role, text, delay = 0) {
  return new Promise(resolve => {
    setTimeout(() => {
      const wrap = document.createElement('div');
      wrap.className = `msg ${role}`;

      const emojiMap = { bot: '🦷', user: '👤' };
      wrap.innerHTML = `
        <div class="msg-avatar">${role === 'bot' ? '🦷' : '👤'}</div>
        <div>
          <div class="msg-bubble">${text}</div>
          <span class="msg-time">${now()}</span>
        </div>
      `;
      messagesEl.appendChild(wrap);
      scrollBottom();
      resolve();
    }, delay);
  });
}

function showTyping(ms = 1200) {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'msg bot typing-wrap';
    wrap.innerHTML = `
      <div class="msg-avatar">🦷</div>
      <div class="msg-bubble">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    messagesEl.appendChild(wrap);
    scrollBottom();
    setTimeout(() => {
      wrap.remove();
      resolve();
    }, ms);
  });
}

function updateLead(patch) {
  Object.assign(state.lead, patch);
  renderLeadPanel();
}

function renderLeadPanel() {
  const l = state.lead;
  const setVal = (el, val) => {
    if (!el) return;
    if (val) {
      el.textContent = val;
      el.className = 'lead-field-val';
    } else {
      el.textContent = '–';
      el.className = 'lead-field-val empty';
    }
  };

  setVal(fName,     l.name);
  setVal(fPhone,    l.phone);
  setVal(fEmail,    l.email);
  setVal(fInterest, l.interest);
  setVal(fConcern,  l.concern);
  setVal(fTimeline, l.timeline);
  setVal(fPrefTime, l.preferredTime);

  if (l.type) {
    fType.innerHTML = `<span class="lead-type-tag ${l.type.toLowerCase()}">${l.type}</span>`;
  } else {
    fType.innerHTML = '<span class="lead-field-val empty">–</span>';
  }

  if (l.status) {
    fStatus.textContent = l.status;
    fStatus.className   = 'lead-field-val';
    leadBadge.textContent = 'New Lead';
    leadBadge.className   = 'lead-badge active';
  } else {
    fStatus.textContent = '–';
    fStatus.className   = 'lead-field-val empty';
    leadBadge.textContent = 'Awaiting';
    leadBadge.className   = 'lead-badge';
  }
}

function showAlert() {
  alertBox.classList.add('visible');
}

// ── Input collection ─────────────────────────────────────────
function askInput(promptText, key, onDone) {
  inputEl.placeholder = promptText;
  inputEl.disabled    = false;
  inputEl.focus();

  function submit() {
    const val = inputEl.value.trim();
    if (!val) return;
    appendMsg('user', val);
    inputEl.value       = '';
    inputEl.disabled    = true;
    inputEl.placeholder = 'Type a message…';
    sendBtn.removeEventListener('click', submit);
    inputEl.removeEventListener('keydown', keyHandler);
    updateLead({ [key]: val });
    onDone(val);
  }

  function keyHandler(e) { if (e.key === 'Enter') submit(); }
  sendBtn.addEventListener('click', submit);
  inputEl.addEventListener('keydown', keyHandler);
}

// ── Flow definitions ─────────────────────────────────────────

// Welcome screen options
const welcomeOptions = [
  { icon: '✨', label: "I'm interested in a smile makeover",          flow: 'makeover'  },
  { icon: '😴', label: 'I need help with snoring or sleep apnea',     flow: 'sleep'     },
  { icon: '💎', label: 'I want veneers or cosmetic bonding',          flow: 'veneers'   },
  { icon: '📅', label: 'I want to book a consultation',               flow: 'booking'   },
  { icon: '🏆', label: 'What makes your practice different?',         flow: 'different' },
];

// ── Shared: collect contact info ─────────────────────────────
async function collectContact(onComplete) {
  await showTyping(900);
  await appendMsg('bot', 'Let me get your contact details so the team can reach you.');
  await showTyping(700);
  await appendMsg('bot', 'What is your <strong>full name</strong>?');
  askInput('Your full name…', 'name', async (name) => {
    await showTyping(700);
    await appendMsg('bot', `Great, ${name}! What's the best <strong>phone number</strong> to reach you?`);
    askInput('Your phone number…', 'phone', async () => {
      await showTyping(700);
      await appendMsg('bot', 'And your <strong>email address</strong>?');
      askInput('Your email address…', 'email', async () => {
        await showTyping(700);
        await appendMsg('bot', 'Perfect. What is your <strong>preferred day and time</strong> for a consultation?');
        askInput('e.g. Tuesday afternoon, mornings only…', 'preferredTime', async () => {
          onComplete();
        });
      });
    });
  });
}

// ── Flow 1: Smile Makeover ───────────────────────────────────
async function flowMakeover() {
  state.flow = 'makeover';
  updateLead({ interest: 'Smile Makeover', type: 'Cosmetic' });

  await appendMsg('user', "I'm interested in a smile makeover");
  await showTyping(1100);
  await appendMsg('bot', "A smile makeover is one of the most life-changing journeys you can take. Dr. Adam Persky and Dr. Silva Battaglin have transformed hundreds of smiles at SmileSketchVegas. 😊");
  await showTyping(900);
  await appendMsg('bot', '<strong>What would you most like to improve about your smile?</strong> (e.g. whitening, gaps, chips, overall shape, straightening)');

  askInput('Describe your main concern…', 'concern', async () => {
    await collectContact(async () => {
      await showTyping(1100);
      await appendMsg('bot', `✅ <strong>Thank you!</strong> I've created a Smile Makeover consultation request for Dr. Persky and Dr. Battaglin at SmileSketchVegas. A team member will contact you within 24 hours to discuss your smile goals and schedule your complimentary consultation.`);
      updateLead({ status: 'New Lead Captured' });
      showAlert();
      clearOptions();
    });
  });
}

// ── Flow 2: Sleep Dentistry ──────────────────────────────────
async function flowSleep() {
  state.flow = 'sleep';
  updateLead({ interest: 'Sleep Dentistry', type: 'Sleep' });

  await appendMsg('user', 'I need help with snoring or sleep apnea');
  await showTyping(1100);
  await appendMsg('bot', "Sleep-disordered breathing affects millions — and there are modern, comfortable alternatives to CPAP. Our team specializes in sleep dentistry at Dentpreneurs and Diamond Dentistry. 😌");
  await showTyping(800);
  await appendMsg('bot', 'Are you dealing with <strong>snoring, CPAP intolerance, or possible sleep apnea</strong>?');

  showOptions([
    { icon: '😮‍💨', label: 'Loud snoring',             flow: '_sleep_snoring' },
    { icon: '😤', label: 'CPAP intolerance',            flow: '_sleep_cpap'    },
    { icon: '🔍', label: 'Possibly undiagnosed apnea', flow: '_sleep_undiag'  },
  ]);
}

async function flowSleepDetail(concern) {
  clearOptions();
  updateLead({ concern });
  await appendMsg('user', concern);
  await showTyping(900);
  await appendMsg('bot', 'Have you already had a <strong>sleep study</strong> done?');

  showOptions([
    { icon: '✅', label: 'Yes, I have a sleep study result', flow: '_sleep_yes_study' },
    { icon: '❌', label: 'No, not yet',                      flow: '_sleep_no_study' },
    { icon: '❓', label: "I'm not sure",                    flow: '_sleep_unsure'   },
  ]);
}

async function flowSleepStudy(answer) {
  clearOptions();
  updateLead({ timeline: answer });
  await appendMsg('user', answer);
  await collectContact(async () => {
    await showTyping(1200);
    await appendMsg('bot', `✅ <strong>Thank you.</strong> Sleep health is a priority. Your enquiry has been flagged for Dr. Persky's sleep dentistry team at Diamond Dentistry. You'll receive a personal follow-up call within 24 hours to review your case and discuss oral appliance options that could transform your sleep.`);
    updateLead({ status: 'New Lead Captured' });
    showAlert();
    clearOptions();
  });
}

// ── Flow 3: Veneers / Cosmetic Bonding ───────────────────────
async function flowVeneers() {
  state.flow = 'veneers';
  updateLead({ interest: 'Veneers / Cosmetic Bonding', type: 'Cosmetic' });

  await appendMsg('user', 'I want veneers or cosmetic bonding');
  await showTyping(1000);
  await appendMsg('bot', 'Excellent choice! Porcelain veneers and cosmetic bonding are our specialties at SmileSketchVegas. Dr. Persky and Dr. Battaglin use the SmileSketch™ approach to preview your results digitally before any treatment begins. 💎');
  await showTyping(800);
  await appendMsg('bot', 'What are you most interested in?');

  showOptions([
    { icon: '🪞', label: 'Porcelain veneers',           flow: '_ven_veneers'   },
    { icon: '🎨', label: 'Cosmetic bonding',             flow: '_ven_bonding'   },
    { icon: '🌟', label: 'Teeth whitening',              flow: '_ven_whitening' },
    { icon: '📋', label: 'Full cosmetic treatment plan', flow: '_ven_full'      },
  ]);
}

async function flowVeneersDetail(concern) {
  clearOptions();
  updateLead({ concern });
  await appendMsg('user', concern);
  await showTyping(900);
  await appendMsg('bot', 'What is your <strong>timeline</strong> for starting treatment?');

  showOptions([
    { icon: '⚡', label: 'As soon as possible',    flow: '_ven_asap'     },
    { icon: '📆', label: 'Within 1–3 months',       flow: '_ven_soon'     },
    { icon: '🔎', label: 'Just researching for now', flow: '_ven_research' },
  ]);
}

async function flowVeneersTimeline(timeline) {
  clearOptions();
  updateLead({ timeline });
  await appendMsg('user', timeline);
  await collectContact(async () => {
    await showTyping(1100);
    await appendMsg('bot', `✅ <strong>Your cosmetic enquiry is captured.</strong> The SmileSketchVegas team will be in touch to schedule your Digital Smile Design preview with Dr. Persky or Dr. Battaglin — completely complimentary, with no obligation.`);
    updateLead({ status: 'New Lead Captured' });
    showAlert();
    clearOptions();
  });
}

// ── Flow 4: Book Consultation ────────────────────────────────
async function flowBooking() {
  state.flow = 'booking';
  updateLead({ interest: 'Book a Consultation', type: 'Consult' });

  await appendMsg('user', 'I want to book a consultation');
  await showTyping(900);
  await appendMsg('bot', "Of course! We offer complimentary consultations for new patients. What type of appointment would you like to book?");

  showOptions([
    { icon: '✨', label: 'Cosmetic smile consultation',  flow: '_book_cosmetic' },
    { icon: '😴', label: 'Sleep dentistry consultation', flow: '_book_sleep'    },
    { icon: '💎', label: 'Veneer/bonding consultation',  flow: '_book_veneer'   },
    { icon: '🦷', label: 'General / new patient visit',  flow: '_book_general'  },
  ]);
}

async function flowBookingType(consultType) {
  clearOptions();
  updateLead({ concern: consultType });
  await appendMsg('user', consultType);
  await collectContact(async () => {
    await showTyping(1000);
    await appendMsg('bot', `✅ <strong>Consultation request confirmed.</strong> You'll receive a call or text from the Dentpreneurs / Diamond Dentistry team within one business hour to confirm your appointment time. We look forward to meeting you.`);
    updateLead({ status: 'New Lead Captured' });
    showAlert();
    clearOptions();
  });
}

// ── Flow 5: What Makes You Different ─────────────────────────
async function flowDifferent() {
  state.flow = 'different';
  await appendMsg('user', 'What makes your practice different?');
  await showTyping(1400);
  await appendMsg('bot', `<strong>Dentpreneurs</strong> is a unique convergence of clinical excellence, cosmetic artistry, and modern technology — guided by Dr. Adam Persky and Dr. Silva Battaglin, both clinical faculty at <strong>UNLV School of Dental Medicine</strong>.`);
  await showTyping(900);
  await appendMsg('bot', `We combine:<br>
    <br>🦷 <strong>Advanced cosmetic dentistry</strong> — including the SmileSketch digital preview process<br>
    😴 <strong>Sleep dentistry</strong> — non-invasive oral appliance therapy for sleep apnea and snoring<br>
    🤖 <strong>AI-driven patient experience</strong> — so you're never left waiting for answers<br>
    🎓 <strong>Academic rigour</strong> — evidence-based care at every appointment`);
  await showTyping(800);
  await appendMsg('bot', 'Would you like to request a complimentary consultation with Dr. Persky or Dr. Battaglin?');

  showOptions([
    { icon: '📅', label: 'Yes — book a consultation', flow: 'booking'    },
    { icon: '✨', label: 'Tell me about smile makeovers', flow: 'makeover' },
    { icon: '😴', label: 'Tell me about sleep dentistry',  flow: 'sleep'    },
  ]);
}

// ── Option router ────────────────────────────────────────────
async function handleOption(opt) {
  clearOptions();
  inputEl.disabled = true;

  switch (opt.flow) {
    // Top-level flows
    case 'makeover':   return flowMakeover();
    case 'sleep':      return flowSleep();
    case 'veneers':    return flowVeneers();
    case 'booking':    return flowBooking();
    case 'different':  return flowDifferent();

    // Sleep sub-flows
    case '_sleep_snoring': return flowSleepDetail('Loud snoring');
    case '_sleep_cpap':    return flowSleepDetail('CPAP intolerance');
    case '_sleep_undiag':  return flowSleepDetail('Possibly undiagnosed sleep apnea');
    case '_sleep_yes_study': return flowSleepStudy('Yes — I have a sleep study');
    case '_sleep_no_study':  return flowSleepStudy('No — not had a sleep study yet');
    case '_sleep_unsure':    return flowSleepStudy("Not sure / need guidance");

    // Veneer sub-flows
    case '_ven_veneers':   return flowVeneersDetail('Porcelain veneers');
    case '_ven_bonding':   return flowVeneersDetail('Cosmetic bonding');
    case '_ven_whitening': return flowVeneersDetail('Teeth whitening');
    case '_ven_full':      return flowVeneersDetail('Full cosmetic treatment plan');
    case '_ven_asap':      return flowVeneersTimeline('As soon as possible');
    case '_ven_soon':      return flowVeneersTimeline('Within 1–3 months');
    case '_ven_research':  return flowVeneersTimeline('Just researching for now');

    // Booking sub-flows
    case '_book_cosmetic': return flowBookingType('Cosmetic smile consultation');
    case '_book_sleep':    return flowBookingType('Sleep dentistry consultation');
    case '_book_veneer':   return flowBookingType('Veneer / bonding consultation');
    case '_book_general':  return flowBookingType('General new patient visit');

    default: console.warn('Unknown flow:', opt.flow);
  }
}

// ── Init / Welcome ───────────────────────────────────────────
async function initChat() {
  clearOptions();
  messagesEl.innerHTML = '';
  alertBox.classList.remove('visible');
  Object.assign(state, { step: 'welcome', flow: null,
    lead: { name:'', phone:'', email:'', interest:'', concern:'', timeline:'', preferredTime:'', type:'', status:'' }
  });
  renderLeadPanel();
  inputEl.disabled    = true;
  inputEl.placeholder = 'Select an option below…';

  await appendMsg('bot', "Hi, welcome to <strong>Dentpreneurs</strong>. 👋<br>I can help with cosmetic dentistry, sleep dentistry, or booking a consultation with Dr. Persky or Dr. Battaglin.<br><br><strong>What brings you in today?</strong>");

  showOptions(welcomeOptions);
}

// ── Reset button ────────────────────────────────────────────
resetBtn.addEventListener('click', initChat);

// ── Scroll-reveal observer ───────────────────────────────────
function initScrollReveal() {
  const els = document.querySelectorAll('.fade-up');
  const io  = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

// ── Mobile nav ───────────────────────────────────────────────
function initMobileNav() {
  const btn  = document.querySelector('.nav-mobile-btn');
  const menu = document.querySelector('.nav-pills');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.style.display === 'flex';
    menu.style.display = open ? '' : 'flex';
    menu.style.flexDirection = 'column';
    menu.style.position      = 'absolute';
    menu.style.top           = '64px';
    menu.style.left          = '0';
    menu.style.right         = '0';
    menu.style.background    = 'rgba(11,27,58,0.98)';
    menu.style.padding       = '12px';
    menu.style.borderBottom  = '1px solid rgba(201,168,76,0.15)';
    if (open) { menu.removeAttribute('style'); }
  });

  document.querySelectorAll('.nav-pills a').forEach(a => {
    a.addEventListener('click', () => menu.removeAttribute('style'));
  });
}

// ── Hero scroll ─────────────────────────────────────────────
function initHeroScroll() {
  const demoBtn = document.getElementById('tryDemoBtn');
  if (demoBtn) {
    demoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('demo').scrollIntoView({ behavior: 'smooth' });
    });
  }
}

// ── Boot ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initMobileNav();
  initHeroScroll();
  initChat();
});
