'use strict';
(() => {
  const config = window.SITE_CONFIG || { email: 'hello@thecoderspot.example', companyName: 'THE CODER SPOT LIMITED' };
  const email = String(config.email || '').trim();
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !/\.(example|invalid|test|localhost)$/i.test(email) && !/@example\.(com|org|net)$/i.test(email);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelector('#year').textContent = String(new Date().getFullYear());
  const contactEmail = document.querySelector('#contact-email');
  contactEmail.textContent = email;
  if (hasEmail) {
    contactEmail.href = `mailto:${email}`;
    document.querySelector('#contact-preview-note').hidden = true;
    document.querySelector('#privacy-contact').textContent = `For website privacy questions, contact ${config.companyName} at ${email}.`;
    document.querySelector('#brief-intro').textContent = 'Tell us a little about your idea. Download your brief or open it in your email app to start the conversation.';
  } else {
    contactEmail.addEventListener('click', event => { event.preventDefault(); openDialog(document.querySelector('#brief-dialog')); });
  }

  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  const closeMenu = () => { menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Open navigation'); mobileNav.hidden = true; };
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mobileNav.hidden = isOpen;
  });
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobileNav.hidden) { closeMenu(); menuToggle.focus(); } });
  window.matchMedia('(min-width: 701px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  }

  const returnFocus = new WeakMap();
  function openDialog(dialog) {
    returnFocus.set(dialog, document.activeElement);
    closeMenu();
    dialog.showModal();
    document.body.classList.add('dialog-open');
  }
  function closeDialog(dialog) { dialog.close(); }
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('[data-close-dialog]').addEventListener('click', () => closeDialog(dialog));
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) {
        document.body.classList.remove('dialog-open');
        const previous = returnFocus.get(dialog);
        if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
      }
    });
  });
  document.querySelectorAll('[data-open-brief]').forEach(button => button.addEventListener('click', () => openDialog(document.querySelector('#brief-dialog'))));
  document.querySelector('[data-open-privacy]').addEventListener('click', () => openDialog(document.querySelector('#privacy-dialog')));

  const projects = {
    roam: {
      name: 'roam ↟', className: 'roam-cover', tagline: 'Ireland, one good detour at a time.', image: './assets/coast.svg', alt: 'Illustration of green Atlantic cliffs',
      title: 'More exploring. Less planning.',
      description: 'An original travel app concept for discovering Ireland at a more personal pace. Roam brings inspiring places, practical route ideas and saved favourites into one calm, easy-to-navigate experience.',
      challenge: 'Make travel discovery feel inspiring without overwhelming people with choices. Help a weekend visitor turn a beautiful place into a simple, flexible plan.',
      features: ['Curated destination discovery', 'Saved places and personal collections', 'Flexible trip planning journeys', 'Readable maps and destination cards'],
      design: ['Nature-inspired colour palette', 'Clear, thumb-friendly navigation', 'Original Irish coastal illustration', 'Reusable mobile interface components']
    },
    bloom: {
      name: 'bloom ✳', className: 'bloom-cover', tagline: 'A little better. At your own pace.', image: './assets/bloom.svg', alt: 'Illustrated peach flower and green leaves',
      title: 'A little space for everyday wellbeing.',
      description: 'An original lifestyle app concept that makes room for small daily rituals. Bloom explores a gentle approach to reflection, breathing and building a routine, without pressure or noisy interfaces.',
      challenge: 'Create a welcoming daily experience that feels supportive rather than demanding. Make a short moment of reflection easy to find, even on a busy day.',
      features: ['Short guided breathing sessions', 'Personal daily reflection prompts', 'Saved wellbeing practices', 'A gentle, flexible routine planner'],
      design: ['Warm, quiet visual language', 'Original botanical illustration', 'Simple one-handed interactions', 'A consistent, welcoming design system']
    }
  };
  const projectDialog = document.querySelector('#project-dialog');
  document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
    const project = projects[button.dataset.project];
    // This template contains only fixed, local editorial content, never form input.
    document.querySelector('#project-dialog-content').innerHTML = `
      <div class="project-dialog-cover ${project.className}"><div><h2 id="project-dialog-title">${project.name}</h2><p>${project.tagline}</p></div><img src="${project.image}" alt="${project.alt}"></div>
      <div class="project-dialog-body"><span class="eyebrow">THE CONCEPT LAB · PRODUCT DESIGN EXPLORATION</span><h3>${project.title}</h3><p>${project.description}</p><h3>The design challenge</h3><p>${project.challenge}</p>
      <div class="project-detail-grid"><div><h4>Proposed experience</h4><ul>${project.features.map(item => `<li>${item}</li>`).join('')}</ul></div><div><h4>Design direction</h4><ul>${project.design.map(item => `<li>${item}</li>`).join('')}</ul></div></div>
      <p class="work-disclosure">This is an illustrative concept, not a commissioned client project or a published app. Features describe the proposed experience. The website previews demonstrate visual design and selected interactions.</p>
      <button class="button" type="button" id="project-start">Have something like this in mind? <span aria-hidden="true">+</span></button></div>`;
    openDialog(projectDialog);
    document.querySelector('#project-start').addEventListener('click', () => {
      closeDialog(projectDialog);
      const briefDialog = document.querySelector('#brief-dialog');
      openDialog(briefDialog);
      returnFocus.set(briefDialog, button);
      const field = document.querySelector('[name="idea"]');
      if (!field.value) field.value = `I'm interested in an app inspired by the ${button.dataset.project === 'roam' ? 'Roam travel' : 'Bloom wellbeing'} concept. `;
    });
  }));

  const steps = {
    discover: { label: 'START WITH WHY', title: 'A shared understanding.\nA stronger starting point.', description: 'We listen, ask questions and map the opportunity. Who is the app for? What should it make easier? Together, we define a focused first release.', items: ['Discovery workshop', 'Product brief', 'Clear roadmap'], sticky: 'What if\nwe could…', sheet: 'THE NEXT GOOD IDEA' },
    design: { label: 'MAKE IT TANGIBLE', title: 'See the experience.\nBefore we build it.', description: 'We turn the brief into user journeys, wireframes and an interactive prototype. You can explore the experience, share feedback and refine the details before development.', items: ['User journeys', 'Interactive prototype', 'Design system'], sticky: 'Make it\nfeel right.', sheet: 'FROM IDEA TO INTERACTION' },
    build: { label: 'CRAFT MEETS CODE', title: 'Real progress.\nOne thoughtful step at a time.', description: 'We develop in manageable stages, with regular reviews and testing along the way. Your design becomes a working app, with quality and maintainability built into the process.', items: ['Working app', 'Regular reviews', 'Quality checks'], sticky: 'Build.\nTest. Refine.', sheet: 'MADE TO WORK BEAUTIFULLY' },
    grow: { label: 'THE NEXT CHAPTER', title: 'Ready for the world.\nOpen to what comes next.', description: 'We help prepare your store release and a clear handover. From there, an agreed support plan can keep the app maintained and help you prioritise future improvements.', items: ['Release preparation', 'Product handover', 'Support planning'], sticky: 'Launch.\nLearn. Grow.', sheet: 'A BEGINNING, NOT AN END' }
  };
  const stepButtons = [...document.querySelectorAll('[data-step]')];
  function selectStep(button, focus = false) {
    const step = steps[button.dataset.step];
    stepButtons.forEach(item => { const selected = item === button; item.setAttribute('aria-selected', String(selected)); item.tabIndex = selected ? 0 : -1; });
    document.querySelector('#process-panel').setAttribute('aria-labelledby', button.id);
    document.querySelector('#process-label').textContent = step.label;
    document.querySelector('#process-title').innerText = step.title;
    document.querySelector('#process-description').textContent = step.description;
    document.querySelector('.sketch-sticky').innerText = step.sticky;
    document.querySelector('.sketch-sheet>span').textContent = step.sheet;
    const deliverables = document.querySelector('#process-deliverables');
    deliverables.replaceChildren(...step.items.map(text => { const span = document.createElement('span'); span.textContent = text; return span; }));
    if (focus) button.focus();
  }
  stepButtons.forEach((button, index) => {
    button.addEventListener('click', () => selectStep(button));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % stepButtons.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + stepButtons.length - 1) % stepButtons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = stepButtons.length - 1;
      if (next !== undefined) { event.preventDefault(); selectStep(stepButtons[next], true); }
    });
  });
  const processMedia = window.matchMedia('(max-width: 700px)');
  function updateOrientation() { document.querySelector('.process-tabs').setAttribute('aria-orientation', processMedia.matches ? 'horizontal' : 'vertical'); }
  processMedia.addEventListener('change', updateOrientation); updateOrientation();

  let saved = false;
  let roamTab = 'explore';
  const saveButton = document.querySelector('.save-place');
  const roamContent = {
    explore: ['A little closer to the wild', 'Find your\nnext great escape.', 'The wild Atlantic', 'Fresh air. Open roads. Your pace.'],
    saved: ['Keep the good places close', 'Your next\nsomeday adventure.', 'Your saved escape', 'The wild Atlantic is on your list.'],
    trips: ['A little room for spontaneity', 'A weekend\nworth wandering.', 'A west coast weekend', 'A sample route · 3 days · your pace.']
  };
  function updateRoam() {
    const content = [...roamContent[roamTab]];
    if (roamTab === 'saved' && !saved) { content[2] = 'Your list starts here'; content[3] = 'Tap the heart to save this escape.'; }
    ['#roam-kicker', '#roam-title', '#roam-place', '#roam-caption'].forEach((selector, index) => { document.querySelector(selector).innerText = content[index]; });
    saveButton.setAttribute('aria-pressed', String(saved));
    saveButton.setAttribute('aria-label', saved ? 'Remove the Wild Atlantic route from saved places' : 'Save the Wild Atlantic route');
    saveButton.textContent = saved ? '♥' : '♡';
  }
  saveButton.addEventListener('click', () => { saved = !saved; updateRoam(); });
  document.querySelectorAll('[data-roam]').forEach(button => button.addEventListener('click', () => {
    roamTab = button.dataset.roam;
    document.querySelectorAll('[data-roam]').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', String(item === button)); });
    updateRoam();
  }));

  const form = document.querySelector('#brief-form');
  function buildBrief() {
    const data = new FormData(form);
    return `${config.companyName}\nPROJECT ENQUIRY\n\nName: ${String(data.get('name')).trim()}\nEmail: ${String(data.get('email')).trim()}\nCompany: ${String(data.get('company')).trim() || 'Not specified'}\n\nInterested in: ${data.getAll('service').join(', ') || 'To discuss'}\nIndicative budget: ${data.get('budget')}\nIdeal start: ${data.get('timeline')}\n\nTHE IDEA\n${String(data.get('idea')).trim()}\n\nThis brief was prepared in the website visitor's browser. Downloading it does not submit an enquiry.\n`;
  }
  const status = document.querySelector('#brief-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const blob = new Blob([buildBrief()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'the-coder-spot-project-brief.txt';
    document.body.append(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Your brief is ready to download. No enquiry has been sent. Keep your copy to share with your development partner.';
  });
  if (hasEmail) {
    const emailButton = document.createElement('button');
    emailButton.type = 'button'; emailButton.className = 'button email-brief-button'; emailButton.textContent = 'Open brief in my email app';
    document.querySelector('#brief-submit').after(emailButton);
    emailButton.addEventListener('click', () => {
      if (!form.reportValidity()) return;
      const body = buildBrief();
      if (body.length > 1800) { status.textContent = `Your brief is too long for a reliable email link. Download it and attach the file in an email to ${email}.`; return; }
      window.location.href = `mailto:${email}?subject=${encodeURIComponent('Mobile app project enquiry')}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Your email app has been requested. Review and send the message there. This website has not sent your enquiry.';
    });
  }
  form.addEventListener('input', () => { status.textContent = ''; });
})();
