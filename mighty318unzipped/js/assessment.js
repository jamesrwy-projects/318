// ============================================
// THE MIGHTY 318 — AI Assessment Logic
// ============================================

const chatMessages = document.getElementById('chatMessages');
const userInput    = document.getElementById('userInput');
const sendBtn      = document.getElementById('sendBtn');
const resetBtn     = document.getElementById('resetBtn');

// Conversation history sent to the API each turn
let conversationHistory = [];
let isTyping = false;
let assessmentComplete = false;

// ── AUTO-RESIZE TEXTAREA ──
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
});

// ── SEND ON ENTER (shift+enter for newline) ──
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

sendBtn.addEventListener('click', handleSend);
resetBtn.addEventListener('click', resetAssessment);

// ── RENDER A MESSAGE BUBBLE ──
function renderMessage(role, text) {
  const msg = document.createElement('div');
  msg.className = `message ${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'ai' ? 'AI' : 'YOU';

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';

  // Check for summary tags
  if (role === 'ai' && text.includes('[SUMMARY]')) {
    const parts   = text.split('[SUMMARY]');
    const before  = parts[0].trim();
    const rest    = parts[1].split('[/SUMMARY]');
    const summary = rest[0].trim();
    const after   = rest[1] ? rest[1].trim() : '';

    if (before) {
      const p = document.createElement('p');
      p.innerHTML = formatText(before);
      bubble.appendChild(p);
    }

    bubble.appendChild(buildSummaryCard(summary));

    if (after) {
      const p = document.createElement('p');
      p.style.marginTop = '1rem';
      p.innerHTML = formatText(after);
      bubble.appendChild(p);
    }

    assessmentComplete = true;
    userInput.disabled = true;
    sendBtn.disabled   = true;
    userInput.placeholder = 'Assessment complete — see your results above.';
  } else {
    bubble.innerHTML = formatText(text);
  }

  msg.appendChild(avatar);
  msg.appendChild(bubble);
  chatMessages.appendChild(msg);
  scrollToBottom();
  return msg;
}

// ── PARSE SUMMARY BLOCK INTO A CARD ──
function buildSummaryCard(raw) {
  const lines = raw.split('\n').filter(l => l.trim());
  const data  = {};

  lines.forEach(line => {
    const idx = line.indexOf(':');
    if (idx > -1) {
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim();
      data[key] = val;
    }
  });

  const card = document.createElement('div');
  card.className = 'summary-card';

  const heading = document.createElement('h4');
  heading.textContent = `${data.NAME ? data.NAME + "'s " : ''}Assessment Summary`;
  card.appendChild(heading);

  const fields = [
    { key: 'GOAL',             label: 'Primary Goal' },
    { key: 'CURRENT_LEVEL',    label: 'Current Level' },
    { key: 'KEY_CHALLENGE',    label: 'Key Challenge' },
    { key: 'RECOMMENDED_PATH', label: 'Recommended Path' },
    { key: 'NOTES',            label: 'Coach Notes' },
  ];

  fields.forEach(({ key, label }) => {
    if (!data[key]) return;
    const section = document.createElement('div');
    section.className = 'summary-section';

    const lbl = document.createElement('div');
    lbl.className = 'summary-section-label';
    lbl.textContent = label;

    const val = document.createElement('p');
    val.textContent = data[key];

    section.appendChild(lbl);
    section.appendChild(val);
    card.appendChild(section);
  });

  const cta = document.createElement('div');
  cta.className = 'summary-cta';
  cta.innerHTML = `
    <a href="mailto:hello@themighty318.com?subject=Assessment%20Enquiry%20-%20${encodeURIComponent(data.NAME || 'New Client')}&body=Hi%2C%20I%20just%20completed%20the%20fitness%20assessment%20and%20would%20like%20to%20learn%20more." class="btn btn-primary">Work With Us</a>
    <button class="btn btn-ghost" onclick="window.print()">Save Summary</button>
  `;
  card.appendChild(cta);

  return card;
}

// ── SIMPLE TEXT FORMATTER (line breaks, bold) ──
function formatText(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

// ── TYPING INDICATOR ──
function showTyping() {
  const msg = document.createElement('div');
  msg.className = 'message ai';
  msg.id = 'typingMsg';

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = 'AI';

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.innerHTML = `<div class="typing-indicator"><span></span><span></span><span></span></div>`;

  msg.appendChild(avatar);
  msg.appendChild(bubble);
  chatMessages.appendChild(msg);
  scrollToBottom();
}

function hideTyping() {
  const el = document.getElementById('typingMsg');
  if (el) el.remove();
}

// ── SCROLL TO BOTTOM ──
function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ── CALL BACKEND FUNCTION ──
async function callAPI() {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: conversationHistory }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data.content;
}

// ── HANDLE USER SEND ──
async function handleSend() {
  const text = userInput.value.trim();
  if (!text || isTyping || assessmentComplete) return;

  // Render user message
  renderMessage('user', text);
  conversationHistory.push({ role: 'user', content: text });

  // Clear input
  userInput.value = '';
  userInput.style.height = 'auto';

  // Lock UI
  isTyping    = true;
  sendBtn.disabled  = true;
  userInput.disabled = true;

  showTyping();

  try {
    const reply = await callAPI();
    hideTyping();
    conversationHistory.push({ role: 'assistant', content: reply });
    renderMessage('ai', reply);
  } catch (err) {
    hideTyping();
    renderMessage('ai', 'I'm having trouble connecting right now. Please refresh the page and try again, or email us directly at hello@themighty318.com.');
    console.error(err);
  } finally {
    if (!assessmentComplete) {
      isTyping           = false;
      sendBtn.disabled   = false;
      userInput.disabled = false;
      userInput.focus();
    }
  }
}

// ── RESET ──
function resetAssessment() {
  conversationHistory = [];
  assessmentComplete  = false;
  chatMessages.innerHTML = '';
  userInput.value    = '';
  userInput.style.height = 'auto';
  userInput.disabled = false;
  userInput.placeholder = 'Type your response here…';
  sendBtn.disabled   = false;
  isTyping           = false;
  startConversation();
}

// ── KICK OFF WITH OPENING MESSAGE ──
async function startConversation() {
  showTyping();
  // Brief delay for realism
  await new Promise(r => setTimeout(r, 900));
  hideTyping();

  const opening = "Welcome. I'm the 318 Coach — I'll be walking you through a short assessment so we can understand where you are and what you need.\n\nLet's start simple: what's your name?";
  conversationHistory.push({ role: 'assistant', content: opening });
  renderMessage('ai', opening);
  userInput.focus();
}

// ── INIT ──
startConversation();
