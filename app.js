// منطق التطبيق الرئيسي

const state = {
  character: null,
  budgetUSD: 10,
  points: 100,        // 10 نقاط لكل دولار
  pointsPerMessage: 2, // كل رسالة من المستخدم بتكلّف نقطتين (رسالة + رد)
  messagesUsed: 0,
  maxMessages: 50,
};

const POINTS_PER_DOLLAR = 10;
const POINTS_PER_MESSAGE = 2;

// === Setup Screen ===
const charButtons = document.querySelectorAll('.char-btn');
const budgetInput = document.getElementById('budget');
const budgetValue = document.getElementById('budget-value');
const pointsDisplay = document.getElementById('points');
const messagesCountDisplay = document.getElementById('messages-count');
const startBtn = document.getElementById('start-btn');

charButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    charButtons.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    state.character = btn.dataset.character;
    startBtn.disabled = false;
  });
});

function updateBudget() {
  const usd = parseInt(budgetInput.value);
  state.budgetUSD = usd;
  state.points = usd * POINTS_PER_DOLLAR;
  state.maxMessages = Math.floor(state.points / POINTS_PER_MESSAGE);
  state.messagesUsed = 0;

  budgetValue.textContent = usd;
  pointsDisplay.textContent = state.points;
  messagesCountDisplay.textContent = state.maxMessages;
}

budgetInput.addEventListener('input', updateBudget);
updateBudget();

startBtn.addEventListener('click', () => {
  if (!state.character) {
    alert('اختار سالي أو سامي الأول');
    return;
  }
  startChat();
});

function startChat() {
  document.getElementById('setup-screen').classList.remove('active');
  document.getElementById('chat-screen').classList.add('active');

  const headerAvatar = document.getElementById('header-avatar');
  const headerName = document.getElementById('header-name');
  const remainingPoints = document.getElementById('remaining-points');

  if (state.character === 'saly') {
    headerAvatar.className = 'avatar avatar-saly';
    headerAvatar.textContent = 'س';
    headerName.textContent = 'سالي';
  } else {
    headerAvatar.className = 'avatar avatar-sami';
    headerAvatar.textContent = 'سـ';
    headerName.textContent = 'سامي';
  }

  remainingPoints.textContent = state.points;

  // رسالة ترحيب
  setTimeout(() => {
    const greeting = state.character === 'saly'
      ? "أهلًا بيك! أنا سالي 💕 وحشتني، عاملة إيه؟"
      : "أهلًا يا صاحبي! أنا سامي، عامل إيه؟";
    addBotMessage(greeting);
  }, 500);
}

// === Chat Logic ===
const messagesEl = document.getElementById('messages');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const typingIndicator = document.getElementById('typing-indicator');
const backBtn = document.getElementById('back-btn');

function addUserMessage(text) {
  const div = document.createElement('div');
  div.className = 'message user';
  div.textContent = text;
  messagesEl.appendChild(div);
  scrollToBottom();
}

function addBotMessage(text) {
  const div = document.createElement('div');
  div.className = 'message bot';
  div.textContent = text;
  messagesEl.appendChild(div);
  scrollToBottom();
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function deductPoints(amount) {
  state.points -= amount;
  state.messagesUsed++;
  document.getElementById('remaining-points').textContent = state.points;
}

function getRandomResponse() {
  const pool = responses[state.character];
  return pool[Math.floor(Math.random() * pool.length)];
}

function getKeywordResponse(text) {
  const lower = text.toLowerCase();
  const kw = keywordResponses[state.character];

  if (/مرحبا|اهلا|أهلا|السلام|هاي|hi|hello/i.test(lower)) {
    return kw.greet[Math.floor(Math.random() * kw.greet.length)];
  }
  if (/حبك|بحب|حبيب/i.test(lower)) {
    return kw.love[Math.floor(Math.random() * kw.love.length)];
  }
  if (/زعلان|حزين|تعبان|مضايق|وحش/i.test(lower)) {
    return kw.sad[Math.floor(Math.random() * kw.sad.length)];
  }
  if (/سعيد|فرحان|مبسوط|حلو|مبروك/i.test(lower)) {
    return kw.happy[Math.floor(Math.random() * kw.happy.length)];
  }
  if (/باي|مع السلامة|الى اللقاء/i.test(lower)) {
    return kw.bye[Math.floor(Math.random() * kw.bye.length)];
  }
  return null;
}

function sendMessage() {
  const text = messageInput.value.trim();
  if (!text) return;

  // فحص النقاط
  if (state.points < POINTS_PER_MESSAGE) {
    addBotMessage(
      state.character === 'saly'
        ? "خلصت نقاطك يا حبيبي 💔 زوّد ميزانيتك عشان نكمل كلام"
        : "خلصت نقاطك يا صاحبي 😅 زوّد الميزانية ونكمل"
    );
    messageInput.disabled = true;
    sendBtn.disabled = true;
    return;
  }

  addUserMessage(text);
  deductPoints(POINTS_PER_MESSAGE);
  messageInput.value = '';

  // مؤشر كتابة
  typingIndicator.classList.remove('hidden');
  scrollToBottom();

  const delay = 800 + Math.random() * 1200;
  setTimeout(() => {
    typingIndicator.classList.add('hidden');
    const reply = getKeywordResponse(text) || getRandomResponse();
    addBotMessage(reply);
  }, delay);
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage();
});

backBtn.addEventListener('click', () => {
  document.getElementById('chat-screen').classList.remove('active');
  document.getElementById('setup-screen').classList.add('active');
  messagesEl.innerHTML = '';
  state.messagesUsed = 0;
});