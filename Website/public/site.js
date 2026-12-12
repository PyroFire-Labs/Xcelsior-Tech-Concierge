const menu = document.querySelector('.menu-toggle');
menu.hidden = false;

menu.addEventListener('click', () => {
  const expanded = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!expanded));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.offsetParent && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

const conciergeHome = document.querySelector('.concierge-home');
const heroCall = conciergeHome?.querySelector('#hero-call');
const callbar = conciergeHome?.querySelector('#callbar');
if (heroCall && callbar && 'IntersectionObserver' in window) {
  let heroCallVisible = false;
  const observer = new IntersectionObserver(([entry]) => {
    heroCallVisible = entry.isIntersecting;
    if (!callbar.contains(document.activeElement)) callbar.hidden = heroCallVisible;
  });
  observer.observe(heroCall);
  callbar.addEventListener('focusout', event => {
    if (!callbar.contains(event.relatedTarget)) callbar.hidden = heroCallVisible;
  });
}

const motionToggle = conciergeHome?.querySelector('.motion-toggle');
if (motionToggle) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const updateVisibility = () => { motionToggle.hidden = preference.matches; };
  conciergeHome.setAttribute('data-motion-enabled', '');
  updateVisibility();
  preference.addEventListener('change', updateVisibility);
  motionToggle.addEventListener('click', () => {
    const paused = conciergeHome.toggleAttribute('data-motion-paused');
    motionToggle.textContent = paused ? 'Resume animation' : 'Pause animation';
  });
}

const chatForm = document.querySelector('#chat-form');

if (chatForm) {
  const messages = [];
  const messageField = chatForm.elements.message;
  const consent = chatForm.elements.consent;
  const send = chatForm.querySelector('button');
  const status = chatForm.querySelector('[role="status"]');
  const log = document.querySelector('#chat-log');

  function appendMessage(role, text) {
    const message = document.createElement('article');
    const label = document.createElement('strong');
    const body = document.createElement('p');
    label.textContent = role;
    body.textContent = text;
    message.append(label, body);
    log.append(message);
    log.scrollTop = log.scrollHeight;
  }

  send.disabled = false;
  status.textContent = '';
  messageField.addEventListener('input', () => messageField.setCustomValidity(''));

  chatForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;
    const question = messageField.value.trim();
    if (!question) {
      messageField.setCustomValidity('Enter a question.');
      messageField.reportValidity();
      return;
    }

    const next = { role: 'user', content: question };
    send.disabled = true;
    messageField.readOnly = true;
    consent.disabled = true;
    status.textContent = 'Waiting for a reply…';

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consent: consent.checked, messages: [...messages.slice(-8), next] }),
      });
      const result = await response.json();
      if (!response.ok || typeof result.answer !== 'string') {
        status.textContent = result.error || 'The chat is unavailable. Try a guided topic or contact XTC.';
        return;
      }

      messages.push(next, { role: 'assistant', content: result.answer });
      appendMessage('You', question);
      appendMessage('XTC Agent', result.answer);
      messageField.value = '';
      status.textContent = '';
    } catch {
      status.textContent = 'The chat is unavailable. Try a guided topic or contact XTC.';
    } finally {
      send.disabled = false;
      messageField.readOnly = false;
      consent.disabled = false;
      messageField.focus();
    }
  });
}
