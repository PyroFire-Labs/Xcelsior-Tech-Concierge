import { attFeeSchedule, conciergeHome, conciergeServices } from './concierge.mjs';

export const navigation = [
  ['Services', '/Services'], ['Products', '/Products'], ['Applications', '/Applications'],
  ['Clients', '/Clients'], ['Data Protection', '/DataProtection'], ['Vision', '/Vision'],
  ['Academy', '/Academy'], ['Agent', '/Agent'], ['Contact', '/Contact'],
];

export const topics = ['Technology support', 'Academy and training', 'BlackHole Protocol', 'Other inquiry'];

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

const action = (label, href, primary = false) => `<a class="button${primary ? ' button-primary' : ''}" href="${escapeHtml(href)}">${label}</a>`;
const link = (label, href) => `<a class="text-link" href="${href}">${label}<span aria-hidden="true"></span></a>`;

function layout(title, description, path, content) {
  const links = navigation.map(([label, href]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}${href === '/Contact' ? ' class="nav-contact"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}"><meta name="theme-color" content="#0a0e14">
  <title>${escapeHtml(title)}${path === '/' ? '' : ' | Xcelsior Tech Concierge'}</title>
  <link rel="icon" href="/assets/favicon.png" type="image/png">
  <link rel="stylesheet" href="/site.css">${path === '/' ? '<link rel="stylesheet" href="/concierge.css?v=2">' : ''}<script defer src="/site.js${path === '/' ? '?v=concierge' : ''}"></script>
</head>
<body${path === '/' ? ' class="concierge-page"' : ''}>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header"><div class="wrap header-inner">
    <a class="brand" href="/" aria-label="Xcelsior Tech Concierge home"${path === '/' ? ' aria-current="page"' : ''}>
      <img src="/assets/xtc-mark.png" alt="" width="608" height="192"><span>xcelsiortech<span class="brand-dot">.</span>org</span>
    </a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation" hidden>Menu <span aria-hidden="true"></span></button>
    <nav class="navigation" id="navigation" aria-label="Main navigation">${links}</nav>
  </div></header>
  <main id="main" tabindex="-1">${content}</main>
  <footer class="site-footer"><div class="wrap footer-inner">
    <div class="footer-brand"><img src="/assets/xtc-mark.png" alt="" width="608" height="192"><div><strong>Xcelsior Tech Concierge</strong><small>A PyroFire Labs company</small></div></div>
    <nav aria-label="Footer navigation"><a href="/Vision">Vision</a><a href="/Academy">Academy</a><a href="/Contact">Contact</a></nav>
  </div></footer>
</body>
</html>`;
}

function masthead(label, title, description, actions = '') {
  return `<section class="masthead"><div class="wrap masthead-content">
    <p class="eyebrow">${label}</p><h1>${title}</h1><p class="lede">${description}</p>${actions ? `<div class="actions">${actions}</div>` : ''}
  </div></section>`;
}

const card = (title, text, foot = '') => `<article class="card"><h2>${title}</h2><p>${text}</p>${foot}</article>`;
const grid = (...cards) => `<section class="section"><div class="wrap cards">${cards.join('')}</div></section>`;
const callout = (title, text, actions) => `<section class="section callout"><div class="wrap callout-inner"><div><h2>${title}</h2><p>${text}</p></div><div class="actions">${actions}</div></div></section>`;
const signIn = url => url
  ? action('Notebook sign-in', url, true)
  : '<p class="availability"><span aria-hidden="true"></span> Notebook access opens after the recovery system is verified.</p>';

function services() {
  return masthead(
    'Services',
    'Practical help with the tech you use.',
    'Joshua helps at your home and over the phone. The concierge plan starts at $199.99 per month and includes four in-home visits and unlimited support calls.',
    action('See the concierge plan', '/#pricing', true) + action('Ask about support', '/Contact'),
  ) + grid(...conciergeServices.map(([, title, description]) => card(title, description))) + callout(
    'Want to practice at your own pace?',
    'Get one-on-one help with your devices or start with a free XTC Academy lesson.',
    action('Explore XTC Academy', '/Academy'),
  );
}

function products() {
  return masthead('Products', 'Tools for protecting sensitive information.', 'Explore what Xcelsior Tech Concierge is developing and how each product is intended to help.') + `<section class="section"><div class="wrap"><article class="product-panel"><span class="status-label">In development</span><h2>XTC BlackHole Protocol</h2><p>An encrypted notebook designed to keep recovery codes, credentials, and sensitive notes in one protected place. Set up an Authorized Signer to help verify a future recovery request.</p>${action('Explore BlackHole Protocol', '/DataProtection', true)}</article></div></section>`;
}

function applications(config) {
  return masthead('Applications', 'Find the right tool for the task.', 'Get guided help with everyday technology and learn where to turn for private data protection.') + grid(
    card('XTC Agent', config.agentEnabled ? 'Chat with an AI assistant for troubleshooting, device setup, suspicious messages, and guidance on XTC services.' : 'Use the guided help topics for troubleshooting, device setup, suspicious messages, and XTC services. The live AI chat is currently unavailable.', link('Open XTC Agent', '/Agent')),
    card('XTC BlackHole Protocol', 'An encrypted notebook in development for sensitive notes and recovery information.', link('Read about data protection', '/DataProtection')),
  );
}

function clients(config) {
  return masthead('Clients', 'Support for the people who use technology every day.', 'Xcelsior works with individuals and families who want clearer answers and more confidence using their technology.', action('Compare in-home fees', '/#fee-comparison', true) + action('AT&amp;T Internet fee schedule', attFeeSchedule)) + grid(
    card('Individuals and older adults', 'Get help making sense of devices, accounts, bills, and unexpected messages at a pace that works for you.'),
    card('Families and trusted helpers', 'Learn how to support someone with technology while respecting their privacy and keeping them in control of their choices.'),
  ) + `<section class="section section-tint"><div class="wrap split"><div><p class="eyebrow">Client access</p><h2>BlackHole Protocol</h2></div><div><p>Clients will use their own accounts to open the encrypted notebook after launch.</p><div class="actions">${signIn(config.notebookUrl)}${action('Explore data protection', '/DataProtection')}</div></div></div></section>`;
}

function protection(config) {
  return masthead('Data Protection', 'XTC BlackHole Protocol', 'An encrypted notebook in development for recovery codes, credentials, and other sensitive notes.', signIn(config.notebookUrl)) + grid(
    card('A notebook for sensitive notes', 'The planned notebook will let clients create, edit, retrieve, and delete their notes from a private account.'),
    card('Protection and access', 'The release design calls for multifactor sign-in, encryption for notes and backups, and access limited to each client’s own notebook.'),
    card('Recovery that restores the notes', 'Recovering an account also needs to restore access to its existing encrypted notes. The key custody and recovery design is still in development.'),
  ) + `<section class="section section-tint"><div class="wrap recovery"><div>
    <p class="eyebrow">Authorized Signer policy</p><h2>Why we ask for an Authorized Signer</h2>
    <p>The policy is designed to help you keep access to information you depend on. Choosing someone you trust in advance gives you someone to turn to if you forget your password or get locked out. You stay in control of your encrypted notes.</p>
    <div class="age-rules"><div><strong>Under 55</strong><p>You may choose to enroll an Authorized Signer.</p></div><div><strong>Age 55 and older</strong><p>XTC requires an Authorized Signer who has accepted the role before you can use the notebook. Existing clients will be prompted before their 55th birthday.</p></div></div>
  </div><div class="panel"><h2>How recovery will work</h2><ol class="reading-list">
    <li><strong>Choose someone you trust.</strong> Invite a family member, friend, neighbor, or another trusted person. They accept through their own verified account. You can replace or remove them while signed in, subject to the enrollment requirement.</li>
    <li><strong>Start a recovery request.</strong> XTC verifies your identity. When you’ve enrolled a signer, they separately approve or decline that specific request.</li>
    <li><strong>Regain access to your notes.</strong> After the required checks pass, you can reopen your existing notebook. The signer’s role is limited to the recovery decision.</li>
  </ol></div></div></section>` + callout('Questions about recovery?', 'Ask XTC about setting up a trusted helper or preparing for a lockout.', action('Contact XTC', '/Contact?topic=BlackHole%20Protocol', true));
}

function vision() {
  return masthead('Vision', 'Everyone deserves clear answers about technology.', 'Xcelsior Tech Concierge began with a neighbor who needed help with her phone. That experience still shapes how we work.') + `<section class="section"><div class="wrap vision-grid">
    <aside aria-label="On this page"><p class="eyebrow">On this page</p><a href="#what">What Xcelsior stands for</a><a href="#origin">How it started</a><a href="#future">Where we’re going</a></aside>
    <div class="reading">
      <section id="what"><h2>What Xcelsior stands for</h2><p>People should be able to understand the technology they rely on and make informed choices about it. That means explaining what’s changing, what it costs, and what options are available in language you can use.</p></section>
      <section id="origin"><h2>How it started</h2><blockquote><p>My 85-year-old neighbor in Gurnee, Illinois, was looking for help with her Samsung A10. She told me she went back to her mobile provider about once a week. As she described it, services kept being added to her account while she was still trying to get help with the phone or figure out what to replace it with.</p><p>I bought her a second-generation iPhone SE with my own money and added her to my phone plan. I wanted older adults to have a place they could turn for clear answers and more control over the technology they were paying for. That’s where Xcelsior started.</p><footer>Founder of Xcelsior Tech Concierge</footer></blockquote></section>
      <section id="future"><h2>Where we’re going</h2><p>We see technological literacy as a first line of defense against cybercrime and social engineering. It begins with knowing how to check what changed on an account, verify who’s asking for information, and pause before acting under pressure.</p><p>XTC Academy puts those skills into practice with lessons people can use and share with someone they trust.</p></section>
    </div></div></section>` + callout('Put it into practice.', 'Start with a lesson or ask us about a situation you’re facing.', action('Visit the Academy', '/Academy', true) + action('Contact XTC', '/Contact'));
}

const lessons = [
  ['account-changes', 'Check a change on your account', 'Open your provider’s app or website using an address you already know. Compare the latest bill with the previous bill and look for new line items, trial end dates, or device charges. Ask the provider to explain each unfamiliar charge and save the confirmation of any change you request.', 'A text says your bill is overdue and includes a payment link. How can you check?', 'Open the provider’s official app or call the number on a recent bill. Check the balance there before making a payment.'],
  ['scams', 'Verify a suspicious message', 'Pause before answering, opening a link, or sharing a code. Contact the person or organization through a number or app you already trust. A familiar name or phone number in a message can be faked.', 'A caller says they’re from your bank and asks you to read them a code to stop a charge. What should you do?', 'End the call. Call the number on your bank card or use its official app. Keep the code private.'],
  ['backups', 'Protect photos and important files', 'Check what your device backs up and when that backup last completed. Open a sample photo or file from the backup location. Before a repair or reset, confirm you can access the backup from another device and know how you’ll restore it.', 'Someone suggests resetting a phone that contains your only copy of family photos. What comes first?', 'Make a backup and verify that the photos are accessible from another device before considering a reset.'],
  ['buying-decisions', 'Make a device or plan decision', 'List the features you use and the problem you need to solve. Ask for the full monthly price, one-time fees, and when promotions expire. Save the written quote so you can compare it with your current plan before agreeing.', 'A salesperson mentions a lower monthly price with a new device. What should you compare?', 'Compare the total cost over the agreement, including activation fees, device payments, and the price after promotions end.'],
];

function academy() {
  return masthead('Academy', 'Learn the digital skills you can use today.', 'Practice how to make technology decisions, protect important files, and spot attempts to mislead you.') + `<section class="section"><div class="wrap lesson-list">${lessons.map(([id, title, text, question, answer]) => `<article class="lesson" id="${id}"><h2>${title}</h2><p>${text}</p><details><summary>${question}</summary><p>${answer}</p></details>${id === 'scams' ? '<p><a href="https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams">FTC guide to recognizing phishing</a></p>' : ''}</article>`).join('')}</div></section>` + callout('Need to talk it through?', 'Use XTC Agent for a starting point or take your question to a person.', action('Open XTC Agent', '/Agent', true) + action('Contact XTC', '/Contact'));
}

const guides = [
  ['troubleshoot', 'Troubleshoot a problem', 'Start by writing down what changed and when. Check power, cables, and whether other devices have the same problem. Before considering a reset, verify your important photos and files are backed up and can be opened.', '/Academy#backups', 'Check your backup'],
  ['connect', 'Connect a device or service', 'Use the instructions from the device maker. Confirm you’re connecting to the intended network or account. If a device asks for access you weren’t expecting, pause and check its official setup guide.', '/Services', 'Find setup help'],
  ['suspicious', 'Check a suspicious message', 'Leave the message as it is. Use the company’s official app or a phone number you already trust to check whether the request is real.', '/Academy#scams', 'Practice recognizing scams'],
  ['xts-help', 'Find XTC help', 'For device and network support, start with Services. Explore Academy for lessons, Applications for software, and Contact to reach a person.', '/Applications', 'Browse XTC applications'],
];

function agent(config) {
  const console = config.agentEnabled ? `<div class="panel chat-panel" id="live-chat"><h2>Live AI chat</h2>
    <p id="chat-help">You’re speaking with AI. XTC sends your messages and recent replies to OpenAI to answer. XTC keeps the chat in this tab. OpenAI may retain API data under its data controls. Keep passwords, verification codes, and private notes out of the chat.</p>
    <p><a href="https://developers.openai.com/api/docs/guides/your-data">OpenAI API data controls</a></p>
    <div class="chat-log" id="chat-log" aria-live="polite" aria-label="Conversation"></div>
    <form id="chat-form" aria-describedby="chat-help"><label class="check"><input type="checkbox" name="consent" required> I agree to send my messages for AI processing.</label><label for="message">Your question</label><textarea id="message" name="message" rows="3" maxlength="1600" required></textarea><button class="button button-primary" type="submit" disabled>Send message</button><p class="form-status" role="status">Enable JavaScript to use live chat.</p></form>
  </div>` : `<div class="panel chat-panel" id="live-chat"><span class="status-label">Live AI unavailable</span><h2>Get guidance while you wait</h2><p>Choose a starting point for steps you can take now. If you need help with your specific situation, send XTC an inquiry.</p>${action('Talk to a person', '/Contact', true)}</div>`;
  return masthead('Agent', 'Get help taking the next step.', 'Find a place to start with troubleshooting, device setup, suspicious messages, and Xcelsior services.') + `<section class="section"><div class="wrap agent-layout"><div><h2>Choose a starting point</h2><div class="guide-choices">${guides.map(([id, title], index) => `<a href="#${id}"><span class="guide-icon guide-icon-${index}" aria-hidden="true"></span>${title}</a>`).join('')}</div></div>${console}</div></section>
  <section class="section section-tint"><div class="wrap guide-list">${guides.map(([id, title, text, href, label]) => `<article class="card" id="${id}"><h2>${title}</h2><p>${text}</p>${id === 'suspicious' ? `<details><summary>Already clicked, shared information, or sent money?</summary><ul class="reading-list"><li><strong>Clicked a link.</strong> Close the page. Use the official app or website to check the account. If something downloaded or was installed, seek technical help before using the device for sensitive activity.</li><li><strong>Shared a password or code.</strong> From a trusted device, open the official service, change the password, and review recent sign-ins and recovery settings. Contact the service if you can’t get in.</li><li><strong>Sent money.</strong> Contact your bank or payment provider through a trusted number as soon as possible. Save the messages and receipts.</li></ul><p><a href="https://consumer.ftc.gov/articles/what-do-if-you-were-scammed">FTC steps to take after a scam</a></p></details>` : ''}${link(label, href)}</article>`).join('')}</div></section>`;
}

function contact(_config, state) {
  const { values = {}, error, receipt, requestId } = state;
  const body = receipt ? `<div class="panel form-panel receipt"><h2>Inquiry received</h2><p>Your message was saved to the XTC inquiry inbox. Keep this reference if you need to follow up.</p><p class="receipt-id">${escapeHtml(receipt)}</p>${action('Return home', '/', true)}</div>` : `<form class="panel form-panel" action="/Contact" method="post">
    <h2>Send an inquiry</h2>${error ? `<p class="form-error" role="alert">${escapeHtml(error)}</p>` : ''}
    <input type="hidden" name="requestId" value="${escapeHtml(requestId)}">
    <label for="name">Name</label><input id="name" name="name" autocomplete="name" maxlength="120" required value="${escapeHtml(values.name)}">
    <label for="email">Email</label><input id="email" type="email" name="email" autocomplete="email" maxlength="254" required value="${escapeHtml(values.email)}">
    <label for="topic">What can we help with?</label><select id="topic" name="topic" required><option value="">Choose a topic</option>${topics.map(topic => `<option${values.topic === topic ? ' selected' : ''}>${topic}</option>`).join('')}</select>
    <label for="details">Tell us what’s happening</label><textarea id="details" name="details" rows="5" maxlength="3000" required aria-describedby="contact-privacy">${escapeHtml(values.details)}</textarea>
    <p class="form-note" id="contact-privacy">XTC stores your inquiry and emails it to our support inbox so we can reply. Please keep passwords and verification codes private.</p>
    <button class="button button-primary" type="submit">Send inquiry</button>
  </form>`;
  return masthead('Contact', 'Talk to a person at XTC.', 'Tell us what you need help with. A short description gives us a place to start.') + `<section class="section"><div class="wrap contact-layout"><div><h2>What to include</h2><ul class="reading-list"><li>The device, account, or space you’re asking about.</li><li>What you were trying to do when the problem started.</li><li>Any steps you already tried.</li></ul><p>For immediate guidance on a suspicious message, ${link('start with XTC Agent', '/Agent#suspicious')}.</p></div>${body}</div></section>`;
}

const views = {
  '/': ['Xcelsior Tech Concierge', 'In-home tech support with Joshua Grubbs. Four monthly home visits, unlimited support calls, and one-on-one lessons. Plans start at $199.99 a month.', conciergeHome],
  '/Services': ['Services', 'Personal technology support and digital safety guidance.', services],
  '/Products': ['Products', 'Explore tools in development from Xcelsior Tech Concierge.', products],
  '/Applications': ['Applications', 'Find Xcelsior software and guided technology help.', applications],
  '/Clients': ['Clients', 'Technology support for individuals and families.', clients],
  '/DataProtection': ['Data Protection', 'Learn about XTC BlackHole Protocol and the Authorized Signer recovery policy.', protection],
  '/Vision': ['Vision', 'The Xcelsior Tech Concierge founding story and our commitment to technological literacy.', vision],
  '/Academy': ['Academy', 'Practice handling suspicious messages, account changes, backups, and device purchases.', academy],
  '/Agent': ['Agent', 'Find a safe next step for troubleshooting, setup, and suspicious messages.', agent],
  '/Contact': ['Contact', 'Send an inquiry to Xcelsior Tech Concierge.', contact],
};

export function renderPage(path, config, state = {}) {
  const view = views[path];
  if (!view) {
    return layout('Page not found', 'The requested page could not be found.', path, masthead('Page not found', 'This page isn’t here.', 'Use the navigation or return to the homepage.', action('Go home', '/', true)));
  }
  const [title, description, render] = view;
  return layout(title, description, path, render(config, state));
}
