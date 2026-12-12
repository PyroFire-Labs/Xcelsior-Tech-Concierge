const phoneLabel = '(608) 713-1537';
const phoneLink = 'tel:+16087131537';
const mecha = variant => `<img class="ms ms-${variant}" src="/assets/concierge-mecha.webp" alt="" width="64" height="64" loading="lazy" decoding="async">`;
const call = (label, id = '') => `<a class="btn btn-call" href="${phoneLink}"${id ? ` id="${id}"` : ''}>${label}</a>`;
export const attFeeSchedule = 'https://www.att.com/legal/terms.ATTInternetConsumerFeeSchedule.html';
const bestBuySetup = 'https://www.bestbuy.com/product/home-wi-fi-setup/6929147?skuId=6929147';

const highlights = [
  'Wi-Fi fixed', 'Scams spotted before you act', 'Email that makes sense', 'New phones set up for you', 'One call, one person',
];

const steps = [
  ['call', 'Call Joshua directly', 'Something’s frozen, beeping, or asking for a password you’ve never seen? Call Joshua. Unlimited tech-support calls are included.'],
  ['wrench', 'He comes to you', 'Four in-home visits every month cover the things a call can’t fix, from Wi-Fi dead zones to a new TV or a printer that won’t cooperate.'],
  ['teach', 'You learn at your pace', 'Every visit can double as a lesson. Practice email, maps, photos, or video calls with family on your own devices, in your own home.'],
];

export const conciergeServices = [
  ['call', 'Home Wi-Fi setup and optimization', 'Set up a router or mesh network, find dead zones, and troubleshoot slow speeds or dropped connections.'],
  ['shield', 'Device security and performance', 'Review updates, privacy settings, and app permissions across smart TVs, tablets, phones, and computers.'],
  ['wrench', 'Everyday tech help', 'Get help with a new device, photo and file backups, account changes, upgrades, or a message that looks suspicious.'],
  ['teach', 'Email without the headache', 'Set up and organize your inbox, learn how attachments work, and practice on your own device.'],
  ['call', 'GPS and maps confidence', 'Get directions, compare routes, and learn to save the places you visit most.'],
  ['teach', 'Office apps and operating systems', 'Get step-by-step help with Android, iOS, macOS, and Windows, plus Word, Pages, Google Docs, Sheets, and Slides.'],
];

const safety = [
  ['shield', '“Is this real?” checks', 'Call Joshua to review a suspicious text, email, or pop-up before you click, pay, or share information.'],
  ['teach', 'Bill and plan reviews', 'Review your bills and plans with Joshua to understand charges and spot add-ons you may no longer need.'],
  ['wrench', 'Settings that protect you', 'Get help reviewing privacy settings, app permissions, and updates on the devices you use.'],
];

const lessons = [
  ['teach', 'Email'], ['call', 'GPS and Maps'], ['core', 'Photos and Backups'],
  ['call', 'Video Calls'], ['teach', 'Word and Docs'], ['shield', 'Staying Safe Online'],
];

const questions = [
  ['What if I need a fifth visit in a month?', 'Each additional in-home visit that month is $35.99. Tech-support calls are still unlimited.'],
  ['Who actually shows up at my door?', 'Joshua Grubbs, the owner. The same person who set up your Wi-Fi comes back to help when it needs attention.'],
  ['Is this for me if I already know my way around my devices?', 'Yes. You can call for a second opinion, get help with a new setup, or ask about a suspicious message before you act.'],
  ['How do I sign up?', `Call <a href="${phoneLink}">${phoneLabel}</a> to ask about availability or <a href="/Contact">send an inquiry</a>.`],
  ['What areas and hours do you cover?', 'Call Joshua to confirm whether he can visit your address, when support is available, and the plan’s cancellation terms.'],
];

function feeComparison() {
  const rows = [
    ['XTC', 'Starting monthly price with four home visits and unlimited calls', 19999],
    ['AT&amp;T', 'Four charged DSL, Internet Air, or Fixed Wireless repair dispatches at $99 each', 4 * 9900],
    ['AT&amp;T Fiber / Internet', 'Four charged repair dispatches at $150 each', 4 * 15000],
    ['Best Buy Geek Squad', 'Four separately purchased Home Wi-Fi Setups at $174.99 each', 4 * 17499],
  ];
  const max = Math.max(...rows.map(([, , cents]) => cents));
  const dollars = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2,
  });
  return `<section class="compare" id="fee-comparison" aria-labelledby="fee-comparison-title">
    <h3 id="fee-comparison-title">What four in-home appointments could cost</h3>
    <p class="fine">These examples use the listed fee for each named service, before any applicable taxes or separate subscriptions. The work and eligibility differ by provider. Prices checked December 12, 2026.</p>
    <ul class="fee-bars">
      ${rows.map(([label, description, cents]) => `<li class="bar-row">
        <div class="lbl"><span>${label}</span><strong>${dollars.format(cents / 100)}</strong></div>
        <p class="fee-description">${description}</p>
        <meter class="bar" min="0" max="${max}" value="${cents}" aria-hidden="true"></meter>
      </li>`).join('')}
    </ul>
    <p class="fine fee-sources"><a href="${attFeeSchedule}">AT&amp;T Internet fee schedule</a> · <a href="${bestBuySetup}">Best Buy Home Wi-Fi Setup price</a></p>
  </section>`;
}

export function conciergeHome() {
  const ticker = highlights.map(item => `<span>${item}</span><b aria-hidden="true">•</b>`).join('');
  return `<div class="concierge-home">
    <header class="hero" aria-labelledby="hero-title">
      <div class="portal-stage" aria-hidden="true">
        <img class="portal-img" src="/assets/warp-gate.webp" width="1672" height="941" alt="" fetchpriority="high">
        <div class="swirl"></div><div class="core-glow"></div>
        <div class="streak s1"></div><div class="streak s2"></div><div class="streak s3"></div>
      </div>
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="hero-inner">
        <img class="hero-mark" src="/assets/xtc-mark.png" width="608" height="192" alt="XTC">
        <p class="eyebrow">Xcelsior Tech Concierge</p>
        <h1 id="hero-title">The Ultimate <span>in-home</span> tech concierge</h1>
        <p class="offer">Joshua comes to your home. Get <strong>4 in-home visits a month and unlimited calls</strong> for Wi-Fi, phones, digital safety, and patient one-on-one training. The concierge plan starts at <strong class="price">$199.99/month.</strong></p>
        <div class="hero-ctas">
          ${call(`Call Joshua — ${phoneLabel}`, 'hero-call')}
          <a class="btn btn-ghost" href="#pricing">See the plan</a>
        </div>
        <div class="hero-points">
          <span>${mecha('core')}Same person at your door, every time</span>
          <span>${mecha('call')}Call Joshua directly</span>
          <span>${mecha('shield')}Scam checks before you click</span>
        </div>
        <button class="motion-toggle" type="button" hidden>Pause animation</button>
      </div>
    </header>

    <div class="hazard" aria-hidden="true"></div>
    <div class="marquee" aria-hidden="true"><div class="track">${ticker}${ticker}</div></div>

    <section aria-labelledby="plain-title">
      <div class="wrap plain">
        <h2 class="kicker" id="plain-title">What Joshua does</h2>
        <p class="big">Joshua comes to your home, fixes and sets up your tech, teaches you how to use it, and answers the phone when something breaks. It’s all part of the monthly plan.</p>
        <div class="chips">
          <span>${mecha('core')}For older adults who want someone to call</span>
          <span>${mecha('call')}For families ready to hand off tech support</span>
          <span>${mecha('teach')}Wi-Fi · Security · Training · Everyday fixes</span>
        </div>
      </div>
    </section>

    <section aria-labelledby="story-title">
      <div class="wrap story">
        <div>
          <p class="kicker">Why this exists</p>
          <h2 id="story-title">It started with a neighbor.</h2>
          <p class="lede">In Gurnee, Illinois, Joshua’s 85-year-old neighbor was struggling with an old Samsung phone while her provider kept adding services she didn’t need to her bill.</p>
          <p class="lede">Joshua bought her an iPhone SE, put her on his own plan, and became the person she calls when something goes wrong.</p>
          <blockquote>“Big companies sell you more. A concierge watches out for you.”<footer>The idea behind Xcelsior Tech Concierge</footer></blockquote>
          <a class="text-link" href="/Vision">Read Joshua’s story</a>
        </div>
        <figure><img src="/assets/concierge-living.webp" alt="An older couple looking at a tablet together in their living room" width="1120" height="747" loading="lazy" decoding="async"></figure>
      </div>
    </section>

    <section aria-labelledby="steps-title">
      <div class="wrap">
        <p class="kicker">How concierge works</p>
        <h2 id="steps-title">Three things. That’s the whole system.</h2>
        <ol class="steps">
          ${steps.map(([variant, title, description], index) => `<li class="step"><span class="num" aria-hidden="true">${index + 1}</span>${mecha(variant)}<h3>${title}</h3><p>${description}</p></li>`).join('')}
        </ol>
      </div>
    </section>

    <section class="pricing-sec" id="pricing" aria-labelledby="pricing-title">
      <div class="wrap">
        <p class="kicker">The plan</p>
        <h2 id="pricing-title">One flat price. No surprise bills.</h2>
        <p class="lede">Four home visits and direct phone support each month.</p>
        <div class="price-grid">
          <div class="price-card">
            <p class="fine">Starting at</p>
            <p class="amount">$199.99 <small>/ month</small></p>
            <ul>
              <li>${mecha('wrench')}4 in-home visits every month</li>
              <li>${mecha('call')}Unlimited tech-support calls, direct to Joshua</li>
              <li>${mecha('shield')}Setup, fixes, safety checks, and lessons included</li>
            </ul>
            ${call('Call to check availability')}
            <p class="fine">About $50 per visit when you use all four at the starting price.</p>
            <p class="fine">Extra in-home visits in the same month are $35.99 each.</p>
          </div>
          ${feeComparison()}
        </div>
        <div class="fee-notes">
          <div>
            <h3>AT&amp;T HomeTech Protection</h3>
            <p>$25 a month plus tax and applicable fees. Eligible customers get two in-home network visits per 12 months. Select device installations are $49 each. <a href="https://www.att.com/support/article-modal/wireless/KM1456109/">AT&amp;T plan details</a></p>
          </div>
          <div>
            <h3>Verizon Home Device Advisor</h3>
            <p>$10 a month with eligible home internet or $15 a month plus tax on a mobile account. Two in-home support visits are included per 12 months. Optional installation is $49 per eligible product. <a href="https://www.verizon.com/support/home-device-advisor-faqs/">Verizon plan details</a></p>
          </div>
          <div>
            <h3>T-Mobile Protection 360 HomeTech</h3>
            <p>$25 a month plus tax for device protection and remote tech support. Approved claims carry a $0, $29, or $89 fee depending on the device. Onsite repair is available for some eligible claims. <a href="https://www.t-mobile.com/benefits/phone-protection-plans/p360-home-tech">T-Mobile plan details</a> · <a href="https://www.t-mobile.com/content/dam/digx/tmobile/us/en/non-dynamic-media/pdf/TMUS_P360_HomeTech_Final_7_25_2025_Terms_and_Conditions.pdf#page=4">Onsite repair terms</a></p>
          </div>
          <div>
            <h3>Best Buy Wi-Fi Support</h3>
            <p>A single $174.99 Wi-Fi setup costs $25 less than the XTC starting month. Existing Wi-Fi Support customers may qualify for $49.99 in-home Wi-Fi support visits with hardware help excluded. <a href="https://www.bestbuy.com/site/geek-squad/home-wi-fi-support/pcmcat748302046653.c?id=pcmcat748302046653">Best Buy Wi-Fi Support terms</a></p>
          </div>
        </div>
      </div>
    </section>

    <section aria-labelledby="services-title">
      <div class="wrap">
        <p class="kicker">What Joshua handles</p>
        <h2 id="services-title">Everything with a power button.</h2>
        <div class="svc-grid">
          ${conciergeServices.map(([variant, title, description]) => `<article class="svc">${mecha(variant)}<h3>${title}</h3><p>${description}</p></article>`).join('')}
        </div>
      </div>
    </section>

    <section class="safety" aria-labelledby="safety-title">
      <div class="wrap">
        <p class="kicker">The scam shield</p>
        <h2 id="safety-title">Make the call before you click.</h2>
        <p class="lede">If someone asks you to pay, verify an account, or share a code, call Joshua for a second opinion before you act.</p>
        <div class="shield-row">
          ${safety.map(([variant, title, description]) => `<article class="shield">${mecha(variant)}<h3>${title}</h3><p>${description}</p></article>`).join('')}
        </div>
      </div>
    </section>

    <section aria-labelledby="academy-title">
      <div class="wrap academy">
        <figure><img src="/assets/concierge-training.webp" alt="An older adult practicing on a laptop with a one-on-one instructor at home" width="1120" height="747" loading="lazy" decoding="async"></figure>
        <div>
          <p class="kicker">XTC Academy, in plain English</p>
          <h2 id="academy-title">Lessons that stick, because they’re yours.</h2>
          <p class="lede">Every session happens on your device, at your pace. Practice the things you want to do, and get notes you can refer to later.</p>
          <div class="chips">${lessons.map(([variant, label]) => `<span>${mecha(variant)}${label}</span>`).join('')}</div>
          <a class="text-link" href="/Academy">Explore XTC Academy</a>
        </div>
      </div>
    </section>

    <section class="faq" aria-labelledby="faq-title">
      <div class="wrap">
        <p class="kicker">Fair questions</p>
        <h2 id="faq-title">Before you call</h2>
        <div class="faq-list">${questions.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div>
      </div>
    </section>

    <section class="final" aria-labelledby="final-title">
      <div class="wrap">
        <h2 class="metal" id="final-title">Stop fighting your phone.<br>Get a tech person.</h2>
        <p class="lede">Call Joshua or leave a message so he can call you back.</p>
        <div class="final-ctas">${call(phoneLabel)} <a class="btn btn-ghost" href="/Contact">Send an inquiry</a></div>
      </div>
    </section>

    <aside class="callbar" id="callbar" aria-label="Call Xcelsior Tech Concierge">
      <div class="who"><b>Questions? Call Joshua.</b><span>Xcelsior Tech Concierge · 4 visits/month and unlimited calls</span></div>
      ${call(phoneLabel)}
    </aside>
  </div>`;
}
