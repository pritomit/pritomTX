const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const messages = document.getElementById('chat-messages');
const suggestions = document.querySelectorAll('.suggestion');

function addMessage(text, sender = 'user') {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${sender}`;

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = sender === 'user' ? 'You' : 'AI';

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;

  wrapper.appendChild(avatar);
  wrapper.appendChild(bubble);
  messages.appendChild(wrapper);
  messages.scrollTop = messages.scrollHeight;
}

function buildResponse(prompt) {
  const text = prompt.toLowerCase();

  if (text.includes('summarize') || text.includes('summary')) {
    return 'Here is a concise summary: define the goal, identify the audience, break the work into 3 key phases, and confirm the success metric before implementation.';
  }

  if (text.includes('launch') || text.includes('plan')) {
    return 'A strong launch plan includes: audience definition, landing page, offer positioning, outreach channels, and a measurable milestone checklist for week 1, 2, and 4.';
  }

  if (text.includes('prompt')) {
    return 'A better prompt is specific, role-based, and outcome-focused. Example: "Act as a product strategist. Create a 30-day growth plan for a SaaS startup targeting freelancers."';
  }

  if (text.includes('code') || text.includes('website') || text.includes('app')) {
    return 'Start with the user need, then choose the simplest stack. For a fast static product, use HTML, CSS, and JS. For dynamic features, add a backend API or framework later.';
  }

  if (text.includes('hello') || text.includes('hi')) {
    return 'Hi there! I can help with brainstorming, writing, planning, or turning rough ideas into working prototypes.';
  }

  return 'That’s a great idea. I’d suggest narrowing it to a clear goal, listing the user value, and turning the idea into a simple step-by-step plan before building.';
}

function handleSubmit(event) {
  event.preventDefault();
  const value = input.value.trim();

  if (!value) {
    return;
  }

  addMessage(value, 'user');
  input.value = '';
  input.style.height = 'auto';

  window.setTimeout(() => {
    addMessage(buildResponse(value), 'assistant');
  }, 350);
}

suggestions.forEach((button) => {
  button.addEventListener('click', () => {
    const prompt = button.textContent.trim();
    input.value = prompt;
    input.focus();
  });
});

form.addEventListener('submit', handleSubmit);

input.addEventListener('input', () => {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
});
