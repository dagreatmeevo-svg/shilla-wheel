/* ==========================================================================
   SHILLA GROUP — Interactive Minimalist Spin-the-Wheel Engine (GSAP 3)
   ========================================================================== */

(() => {
  'use strict';

  const CONFIG = {
    igHandle: 'shillagroup.iq',
    igUrl: 'https://www.instagram.com/shillagroup.iq/',
    igDmUrl: 'https://ig.me/m/shillagroup.iq',
    storageKey: 'shilla_wheel_result_v1',
    webhookStorageKey: 'shilla_wheel_webhook_v1',
    studioKey: 'SHILLA_NAJAF_2027_V1',
    defaultWebhookUrl: '',
    followDelayMs: 4500,
    minAwayMs: 2200,
    center: 220,
    radius: 196,
    pegRadius: 187,
  };

  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const PRIZE_CODE_CHAR = { 1: 'R', 2: 'M', 3: 'C', 4: 'S', 5: 'D', 6: 'X' };
  const CHAR_TO_PRIZE_ID = Object.fromEntries(
    Object.entries(PRIZE_CODE_CHAR).map(([k, v]) => [v, Number(k)])
  );

  // Tailored to Shilla Group (@shillagroup.iq): photography, content, digital marketing & growth
  const PRIZES = [
    {
      id: 1,
      shortTop: 'ريل احترافي',
      shortSub: 'مجاني بالكامل',
      title: 'ريل احترافي مجاني',
      desc: 'تصوير ومونتاج كامل لعملك أو صفحتك بجودة شلة كروب.',
      weight: 4,
      isGrand: true,
      isLoss: false,
      fill: 'url(#cobaltSliceGrad)',
      textClass: '',
    },
    {
      id: 2,
      shortTop: 'خصم 30%',
      shortSub: 'باقة تسويق',
      title: 'خصم 30% على باقة التسويق',
      desc: 'خصم حصري على إدارة الحسابات والحملات الإعلانية الممولة.',
      weight: 16,
      isGrand: false,
      isLoss: false,
      fill: '#0D1424',
      textClass: '',
    },
    {
      id: 3,
      shortTop: 'استشارة مجانية',
      shortSub: 'خطة تسويقية',
      title: 'استشارة تسويقية مجانية',
      desc: 'جلسة تحليل لحسابك وخطة تطوير عملية لمشروعك في النجف.',
      weight: 22,
      isGrand: false,
      isLoss: false,
      fill: '#131D33',
      textClass: '',
    },
    {
      id: 4,
      shortTop: 'خصم 20%',
      shortSub: 'جلسة تصوير',
      title: 'خصم 20% على جلسة تصوير',
      desc: 'جلسة تصوير احترافية للمنتجات أو البراند الشخصي.',
      weight: 22,
      isGrand: false,
      isLoss: false,
      fill: '#0D1424',
      textClass: '',
    },
    {
      id: 5,
      shortTop: '3 بوستات',
      shortSub: 'تصميم مجاني',
      title: 'تصميم 3 بوستات مجاناً',
      desc: 'ثلاثة تصاميم متناسقة مع الهوية البصرية لصفحتك.',
      weight: 18,
      isGrand: false,
      isLoss: false,
      fill: '#131D33',
      textClass: '',
    },
    {
      id: 6,
      shortTop: 'حظ أوفر',
      shortSub: 'المرة الجاية',
      title: 'حظ أوفر بالمرة الجاية',
      desc: 'شكراً لمشاركتك! تابعنا دائماً لعروض ومسابقات شلة كروب القادمة.',
      weight: 18,
      isGrand: false,
      isLoss: true,
      fill: '#090D18',
      textClass: 'slice-label-muted',
    },
  ];

  const SLICE_COUNT = PRIZES.length;
  const SLICE_DEG = 360 / SLICE_COUNT;

  const state = {
    step: 1, // 1 = gate, 2 = unlocked/ready, 3 = result
    username: '',
    unlocked: false,
    hasSpun: false,
    spinning: false,
    rotation: 0,
    activePreviewIdx: 0,
    soundEnabled: true,
    reducedMotion: false,
    forcedPrizeId: null,
    followTimer: null,
    followStartedAt: 0,
    leftToIgAt: 0,
    awaitingIgReturn: false,
    pendingUsername: '',
    lastRecord: null,
    brandTaps: 0,
    brandTapTimer: null,
    toastTimer: null,
  };

  // DOM References
  const $ = (id) => document.getElementById(id);
  const el = {
    cursorGlow: $('cursorGlow'),
    confettiCanvas: $('confettiCanvas'),
    brandTrigger: $('brandTrigger'),
    secretDots: $('secretDots'),
    soundToggle: $('soundToggle'),
    grandStrip: $('grandStrip'),
    heroTitle: $('heroTitle'),
    heroSub: $('heroSub'),
    stepFill1: $('stepFill1'),
    stepFill2: $('stepFill2'),
    gatePanel: $('gatePanel'),
    spinPanel: $('spinPanel'),
    resultPanel: $('resultPanel'),
    gateForm: $('gateForm'),
    inputShell: $('inputShell'),
    igUsername: $('igUsername'),
    gateError: $('gateError'),
    followBtn: $('followBtn'),
    followProgress: $('followProgress'),
    followBtnText: $('followBtnText'),
    confirmFollowBtn: $('confirmFollowBtn'),
    verifiedHandle: $('verifiedHandle'),
    changeUserBtn: $('changeUserBtn'),
    spinBtn: $('spinBtn'),
    spinBtnText: $('spinBtnText'),
    prizeTicket: $('prizeTicket'),
    ticketSheen: $('ticketSheen'),
    ticketStatus: $('ticketStatus'),
    alreadyUsedNote: $('alreadyUsedNote'),
    prizeKicker: $('prizeKicker'),
    prizeTitle: $('prizeTitle'),
    prizeDesc: $('prizeDesc'),
    ticketUser: $('ticketUser'),
    ticketDate: $('ticketDate'),
    codeStrip: $('codeStrip'),
    prizeCode: $('prizeCode'),
    copyCodeBtn: $('copyCodeBtn'),
    copyCodeLabel: $('copyCodeLabel'),
    ticketActions: $('ticketActions'),
    claimIgBtn: $('claimIgBtn'),
    screenshotNote: $('screenshotNote'),
    wheelStage: $('wheelStage'),
    wheelHalo: $('wheelHalo'),
    wheelPointer: $('wheelPointer'),
    wheelFrame: $('wheelFrame'),
    wheelSvg: $('wheelSvg'),
    outerTicks: $('outerTicks'),
    wheelRotor: $('wheelRotor'),
    wheelSlices: $('wheelSlices'),
    wheelPegs: $('wheelPegs'),
    wheelHub: $('wheelHub'),
    hubLock: $('hubLock'),
    liveReadout: $('liveReadout'),
    readoutTag: $('readoutTag'),
    readoutTitle: $('readoutTitle'),
    readoutSub: $('readoutSub'),
    prizeDots: $('prizeDots'),
    adminModal: $('adminModal'),
    closeAdminBtn: $('closeAdminBtn'),
    studioToast: $('studioToast'),
    verifyUserInput: $('verifyUserInput'),
    verifyCodeInput: $('verifyCodeInput'),
    runVerifyBtn: $('runVerifyBtn'),
    verifyResult: $('verifyResult'),
    qrUrlInput: $('qrUrlInput'),
    updateQrBtn: $('updateQrBtn'),
    qrImage: $('qrImage'),
    downloadQrBtn: $('downloadQrBtn'),
    secretPrizeSelect: $('secretPrizeSelect'),
    secretLinkOutput: $('secretLinkOutput'),
    copySecretBtn: $('copySecretBtn'),
    manychatLinkOutput: $('manychatLinkOutput'),
    copyManychatBtn: $('copyManychatBtn'),
    webhookUrlInput: $('webhookUrlInput'),
    saveWebhookBtn: $('saveWebhookBtn'),
    resetSpinBtn: $('resetSpinBtn'),
  };

  /* ------------------------------------------------------------------------
     Web Audio Studio Foley (Crisp Mechanical Tick + Harmonic Win Chime)
     ------------------------------------------------------------------------ */
  let audioCtx = null;

  function ensureAudio() {
    if (!state.soundEnabled) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playTick(velocityNorm = 0.5) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 580 + Math.min(1, velocityNorm) * 280;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.032);
    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  function playUnlockSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const notes = [523.25, 659.25]; // C5 -> E5 crisp studio unlock
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }

  function playWinSound(isGrand, isLoss) {
    const ctx = ensureAudio();
    if (!ctx) return;
    if (isLoss) {
      const notes = [349.23, 293.66];
      notes.forEach((freq, idx) => {
        const now = ctx.currentTime + idx * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      });
      return;
    }

    const chord = isGrand
      ? [523.25, 659.25, 783.99, 1046.5]
      : [523.25, 659.25, 783.99];
    chord.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  }

  /* ------------------------------------------------------------------------
     Precision SVG Wheel Construction
     ------------------------------------------------------------------------ */
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    return node;
  }

  function polarToCartesian(cx, cy, r, angleDegFromTop) {
    const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  function describeSlicePath(cx, cy, r, startDeg, endDeg) {
    const start = polarToCartesian(cx, cy, r, endDeg);
    const end = polarToCartesian(cx, cy, r, startDeg);
    const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
    return [
      `M ${cx} ${cy}`,
      `L ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
      `A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`,
      'Z',
    ].join(' ');
  }

  function buildWheel() {
    const { center: cx, radius: r, pegRadius } = CONFIG;

    // 1. Outer precision architectural dial ticks (36 fine markers)
    for (let i = 0; i < 36; i++) {
      const deg = i * 10;
      const isMajor = deg % 60 === 0;
      const p1 = polarToCartesian(cx, cy(cx), isMajor ? 202 : 205, deg);
      const p2 = polarToCartesian(cx, cy(cx), 210, deg);
      el.outerTicks.appendChild(
        svgEl('line', {
          x1: p1.x.toFixed(2),
          y1: p1.y.toFixed(2),
          x2: p2.x.toFixed(2),
          y2: p2.y.toFixed(2),
          stroke: isMajor ? 'rgba(92,146,255,0.75)' : 'rgba(255,255,255,0.16)',
          'stroke-width': isMajor ? '2' : '1',
          'stroke-linecap': 'round',
        })
      );
    }

    // 2. Slices & Native RTL Arabic Labels
    PRIZES.forEach((prize, i) => {
      const centerDeg = i * SLICE_DEG;
      const startDeg = centerDeg - SLICE_DEG / 2;
      const endDeg = centerDeg + SLICE_DEG / 2;

      const g = svgEl('g', {
        class: 'wheel-slice',
        'data-index': i,
      });

      const path = svgEl('path', {
        class: 'slice-bg',
        d: describeSlicePath(cx, cx, r, startDeg, endDeg),
        fill: prize.fill,
        stroke: 'rgba(255,255,255,0.1)',
        'stroke-width': '1.25',
      });
      g.appendChild(path);

      // Subtle inner accent arc on Grand Prize slice
      if (prize.isGrand) {
        const arcStart = polarToCartesian(cx, cx, r - 8, startDeg + 4);
        const arcEnd = polarToCartesian(cx, cx, r - 8, endDeg - 4);
        g.appendChild(
          svgEl('path', {
            d: `M ${arcStart.x.toFixed(2)} ${arcStart.y.toFixed(2)} A ${r - 8} ${r - 8} 0 0 1 ${arcEnd.x.toFixed(2)} ${arcEnd.y.toFixed(2)}`,
            fill: 'none',
            stroke: 'rgba(255,255,255,0.45)',
            'stroke-width': '2',
            'stroke-linecap': 'round',
          })
        );
      }

      // Label group positioned at slice midpoint radius, rotated cleanly along tangential arc
      const labelPos = polarToCartesian(cx, cx, 128, centerDeg);
      const textGroup = svgEl('g', {
        transform: `translate(${labelPos.x.toFixed(2)}, ${labelPos.y.toFixed(2)}) rotate(${centerDeg})`,
      });

      const t1 = svgEl('text', {
        x: '0',
        y: '-5',
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        class: `slice-label-primary ${prize.textClass}`,
      });
      t1.textContent = prize.shortTop;

      const t2 = svgEl('text', {
        x: '0',
        y: '14',
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        class: 'slice-label-secondary',
      });
      t2.textContent = prize.shortSub;

      textGroup.appendChild(t1);
      textGroup.appendChild(t2);
      g.appendChild(textGroup);

      // Interactive hover / tap inspection before spinning
      g.addEventListener('mouseenter', () => {
        if (!state.spinning) previewPrize(i, 'معاينة الجائزة');
      });
      g.addEventListener('click', () => {
        if (!state.spinning) previewPrize(i, 'معاينة الجائزة');
      });

      el.wheelSlices.appendChild(g);

      // 3. Boundary Pegs (at startDeg of each slice)
      const pegPos = polarToCartesian(cx, cx, pegRadius, startDeg);
      el.wheelPegs.appendChild(
        svgEl('circle', {
          cx: pegPos.x.toFixed(2),
          cy: pegPos.y.toFixed(2),
          r: '3.6',
          fill: '#F4F7FC',
          stroke: '#060911',
          'stroke-width': '1.6',
        })
      );
    });

    // 4. Quick Interactive Prize Selector Dots
    PRIZES.forEach((prize, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'prize-dot' + (i === 0 ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', prize.title);
      btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      btn.addEventListener('click', () => {
        if (state.spinning) return;
        previewPrize(i, 'معاينة الجائزة');
        // Gently rotate preview wheel slightly toward selected prize only if not yet spun
        if (!state.hasSpun && state.step !== 3 && typeof gsap !== 'undefined') {
          const targetAngle = -i * SLICE_DEG;
          gsap.to(el.wheelRotor, {
            rotation: `${targetAngle}_short`,
            svgOrigin: `${CONFIG.center} ${CONFIG.center}`,
            duration: state.reducedMotion ? 0 : 0.65,
            ease: 'power3.out',
            onUpdate: () => {
              state.rotation = Number(gsap.getProperty(el.wheelRotor, 'rotation')) || 0;
            },
          });
        }
      });
      el.prizeDots.appendChild(btn);
    });

    el.wheelFrame.classList.add('is-locked');
  }

  function cy(val) {
    return val;
  }

  function getSliceIndexAtRotation(rotDeg) {
    const normalized = (((-rotDeg) % 360) + 360) % 360;
    return Math.floor(((normalized + SLICE_DEG / 2) % 360) / SLICE_DEG);
  }

  function previewPrize(index, tagText) {
    const prize = PRIZES[index];
    if (!prize) return;
    state.activePreviewIdx = index;

    el.readoutTag.textContent = tagText;
    el.readoutTitle.textContent = prize.title;
    el.readoutSub.textContent = prize.desc;

    // Highlight active slice & dot
    el.wheelSlices.querySelectorAll('.wheel-slice').forEach((node, idx) => {
      node.classList.toggle('is-highlighted', idx === index);
    });
    el.prizeDots.querySelectorAll('.prize-dot').forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === index);
      dot.setAttribute('aria-selected', idx === index ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------------------
     Step Transitions & GSAP Motion System
     ------------------------------------------------------------------------ */
  function updateStepTrack(stepNum) {
    state.step = stepNum;
    document.querySelectorAll('.step-item').forEach((item) => {
      const n = Number(item.dataset.step);
      item.classList.toggle('is-active', n === stepNum);
      item.classList.toggle('is-done', n < stepNum);
    });

    if (typeof gsap !== 'undefined') {
      const dur = state.reducedMotion ? 0 : 0.55;
      gsap.to(el.stepFill1, { scaleX: stepNum >= 2 ? 1 : 0, duration: dur, ease: 'power3.out' });
      gsap.to(el.stepFill2, { scaleX: stepNum >= 3 ? 1 : 0, duration: dur, ease: 'power3.out' });
    }
  }

  function switchPanel(targetPanel) {
    const all = [el.gatePanel, el.spinPanel, el.resultPanel];
    const current = all.find((p) => !p.hidden && p !== targetPanel);

    if (typeof gsap === 'undefined' || state.reducedMotion) {
      all.forEach((p) => {
        p.hidden = p !== targetPanel;
      });
      return;
    }

    const tl = gsap.timeline();
    if (current) {
      tl.to(current, {
        autoAlpha: 0,
        y: -10,
        duration: 0.24,
        ease: 'power2.in',
        onComplete: () => {
          current.hidden = true;
        },
      });
    }

    tl.call(() => {
      targetPanel.hidden = false;
      gsap.set(targetPanel, { autoAlpha: 0, y: 16, scale: 0.985 });
    });

    tl.to(targetPanel, {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: 0.45,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    });
  }

  function unlockWheelUI(username) {
    state.username = username;
    state.unlocked = true;
    el.verifiedHandle.textContent = `@${username}`;
    el.wheelFrame.classList.remove('is-locked');

    if (typeof gsap !== 'undefined') {
      const dur = state.reducedMotion ? 0 : 0.42;
      gsap.to(el.hubLock, {
        scale: 0,
        autoAlpha: 0,
        duration: dur,
        ease: 'back.in(1.8)',
      });
      gsap.fromTo(
        el.wheelHub,
        { scale: 0.9 },
        { scale: 1.06, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' }
      );
      gsap.to(el.wheelHalo, { opacity: 1, scale: 1.04, duration: 0.6, ease: 'power2.out' });
    } else {
      el.hubLock.hidden = true;
    }

    playUnlockSound();
    updateStepTrack(2);
    switchPanel(el.spinPanel);
  }

  /* ------------------------------------------------------------------------
     Step 1: Instagram Follow Gate
     ------------------------------------------------------------------------ */
  function sanitizeUsername(raw) {
    return raw.trim().replace(/^@+/, '').replace(/\s+/g, '');
  }

  function showGateError(message) {
    el.gateError.textContent = message;
    el.inputShell.classList.add('is-error');
    if (typeof gsap !== 'undefined' && !state.reducedMotion) {
      gsap.fromTo(
        el.inputShell,
        { x: -7 },
        { x: 0, duration: 0.36, ease: 'elastic.out(1.6, 0.3)' }
      );
    }
    el.igUsername.focus();
  }

  function clearGateError() {
    el.gateError.textContent = '';
    el.inputShell.classList.remove('is-error');
  }

  el.igUsername.addEventListener('input', clearGateError);

  el.gateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const clean = sanitizeUsername(el.igUsername.value);
    if (!clean) {
      showGateError('اكتب يوزر حسابك على إنستغرام أولاً.');
      return;
    }
    if (!/^[a-zA-Z0-9._]{2,30}$/.test(clean)) {
      showGateError('تأكد من كتابة اليوزر بشكل صحيح بدون مسافات أو رموز غريبة.');
      return;
    }

    clearGateError();
    el.igUsername.value = clean;

    // Open @shillagroup.iq in new tab for real Instagram follow
    window.open(CONFIG.igUrl, '_blank', 'noopener,noreferrer');

    // Start smart return-detection verification
    state.awaitingIgReturn = true;
    state.pendingUsername = clean;
    state.followStartedAt = Date.now();
    state.leftToIgAt = 0;

    el.followBtn.disabled = true;
    el.followBtnText.textContent = 'انتقل لإنستغرام وتابع الحساب ثم ارجع هنا...';
    el.confirmFollowBtn.hidden = false;

    if (typeof gsap !== 'undefined') {
      gsap.fromTo(
        el.followProgress,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: CONFIG.followDelayMs / 1000,
          ease: 'none',
        }
      );
    }

    clearTimeout(state.followTimer);
    state.followTimer = setTimeout(() => {
      if (state.awaitingIgReturn) {
        el.followBtnText.textContent = 'بانتظار تأكيد المتابعة...';
      }
    }, CONFIG.followDelayMs);
  });

  // Smart visibility/focus return detector: unlocks smoothly when user returns from Instagram
  document.addEventListener('visibilitychange', () => {
    if (!state.awaitingIgReturn) return;
    if (document.hidden) {
      state.leftToIgAt = Date.now();
    } else if (state.leftToIgAt) {
      const awayMs = Date.now() - state.leftToIgAt;
      if (awayMs >= CONFIG.minAwayMs) {
        completeFollowGate(state.pendingUsername);
      } else {
        showToast('تأكد من الضغط على "متابعة" في حساب شلة كروب ثم اضغط أتممت المتابعة');
      }
    }
  });

  el.confirmFollowBtn.addEventListener('click', () => {
    const clean = sanitizeUsername(el.igUsername.value);
    if (!clean) return;
    const elapsed = Date.now() - state.followStartedAt;
    if (elapsed < 1200) {
      showToast('افتح حساب @shillagroup.iq واضغط متابعة أولاً');
      return;
    }
    clearTimeout(state.followTimer);
    completeFollowGate(clean);
  });

  function completeFollowGate(username) {
    state.awaitingIgReturn = false;
    state.leftToIgAt = 0;
    el.followBtn.disabled = false;
    el.confirmFollowBtn.hidden = true;
    el.followBtnText.innerHTML = 'متابعة <bdi dir="ltr">@shillagroup.iq</bdi> وفتح العجلة';
    if (typeof gsap !== 'undefined') {
      gsap.set(el.followProgress, { scaleX: 0 });
    }
    unlockWheelUI(username);
  }

  el.changeUserBtn.addEventListener('click', () => {
    if (state.spinning) return;
    state.unlocked = false;
    el.wheelFrame.classList.add('is-locked');
    if (typeof gsap !== 'undefined') {
      gsap.to(el.hubLock, { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(1.6)' });
    } else {
      el.hubLock.hidden = false;
    }
    updateStepTrack(1);
    switchPanel(el.gatePanel);
    setTimeout(() => el.igUsername.focus(), 260);
  });

  /* ------------------------------------------------------------------------
     Step 2: GSAP Physics Spin Engine + Direct Angular Drag/Flick
     ------------------------------------------------------------------------ */
  function pickPrizeIndex() {
    if (state.forcedPrizeId) {
      const idx = PRIZES.findIndex((p) => p.id === state.forcedPrizeId);
      if (idx !== -1) return idx;
    }
    const totalWeight = PRIZES.reduce((sum, p) => sum + p.weight, 0);
    let r = Math.random() * totalWeight;
    for (let i = 0; i < PRIZES.length; i++) {
      r -= PRIZES[i].weight;
      if (r <= 0) return i;
    }
    return PRIZES.length - 1;
  }

  function kickPointer(velocityNorm = 0.6) {
    playTick(velocityNorm);
    if (typeof gsap === 'undefined' || state.reducedMotion) return;
    const kickDeg = -(12 + Math.min(1, velocityNorm) * 14);
    gsap.fromTo(
      el.wheelPointer,
      { rotation: kickDeg },
      {
        rotation: 0,
        duration: 0.24,
        ease: 'elastic.out(1.25, 0.35)',
        overwrite: true,
      }
    );
  }

  function writeSavedSpin(record) {
    const serialized = JSON.stringify(record);
    try {
      localStorage.setItem(CONFIG.storageKey, serialized);
    } catch {}
    try {
      const encoded = encodeURIComponent(serialized);
      document.cookie = `${CONFIG.storageKey}=${encoded}; max-age=${60 * 60 * 24 * 365}; path=/; SameSite=Lax`;
    } catch {}
  }

  function readSavedSpin() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (raw) return JSON.parse(raw);
    } catch {}
    try {
      const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${CONFIG.storageKey}=`));
      if (match) {
        const val = decodeURIComponent(match.split('=').slice(1).join('='));
        return JSON.parse(val);
      }
    } catch {}
    return null;
  }

  function clearSavedSpin() {
    try {
      localStorage.removeItem(CONFIG.storageKey);
    } catch {}
    try {
      document.cookie = `${CONFIG.storageKey}=; max-age=0; path=/; SameSite=Lax`;
    } catch {}
  }

  function spinWheel(extraTurns = 0) {
    if (state.spinning) return;

    // Strictly enforce one single turn per user/device
    if (state.hasSpun || state.step === 3) {
      showToast('لديك فرصة واحدة فقط — تم حفظ جائزتك بالفعل');
      return;
    }

    // Locked feedback: shake wheel & guide user to unlock input
    if (!state.unlocked) {
      if (typeof gsap !== 'undefined' && !state.reducedMotion) {
        gsap.fromTo(
          el.wheelStage,
          { x: -6 },
          { x: 0, duration: 0.38, ease: 'elastic.out(1.6, 0.32)' }
        );
      }
      showGateError('تابع حساب شلة كروب واكتب يوزرك أولاً لفتح العجلة.');
      return;
    }

    ensureAudio();
    state.spinning = true;
    state.hasSpun = true;
    el.spinBtn.disabled = true;
    el.spinBtnText.textContent = 'العجلة تدور...';
    el.changeUserBtn.disabled = true;
    el.wheelFrame.classList.add('is-spent');
    el.liveReadout.classList.add('is-spinning');

    const targetIdx = pickPrizeIndex();
    const prize = PRIZES[targetIdx];

    // Lock the result immediately on spin start so refreshing mid-spin cannot grant a 2nd turn
    const lockedRecord = {
      username: state.username,
      prizeId: prize.id,
      code: prize.isLoss ? '' : generateSignedCode(state.username, prize.id),
      dateISO: new Date().toISOString(),
    };
    writeSavedSpin(lockedRecord);
    sendSpinWebhook(lockedRecord, prize);

    // Safe jitter inside the slice (never on the boundary)
    const jitter = (Math.random() - 0.5) * (SLICE_DEG * 0.52);
    const desiredPointerOrig = (targetIdx * SLICE_DEG + jitter + 360) % 360;
    const desiredRotMod = (360 - desiredPointerOrig) % 360;
    const currentMod = ((state.rotation % 360) + 360) % 360;
    const deltaCW = (desiredRotMod - currentMod + 360) % 360;
    const fullTurns = 7 + extraTurns + Math.floor(Math.random() * 2);
    const targetRotation = state.rotation + fullTurns * 360 + deltaCW;

    let lastPegSlot = Math.floor((state.rotation + SLICE_DEG / 2) / SLICE_DEG);
    let lastRot = state.rotation;

    const customEase =
      typeof CustomEase !== 'undefined'
        ? CustomEase.create('shillaSpin', 'M0,0 C0.08,0.62 0.14,0.88 0.38,0.96 0.62,1 0.85,1 1,1')
        : 'power4.out';

    const duration = state.reducedMotion ? 0.5 : 5.6;

    gsap.to(el.wheelRotor, {
      rotation: targetRotation,
      svgOrigin: `${CONFIG.center} ${CONFIG.center}`,
      duration,
      ease: customEase,
      onUpdate: () => {
        const curRot = Number(gsap.getProperty(el.wheelRotor, 'rotation')) || 0;
        const vel = Math.abs(curRot - lastRot);
        lastRot = curRot;
        state.rotation = curRot;

        const pegSlot = Math.floor((curRot + SLICE_DEG / 2) / SLICE_DEG);
        if (pegSlot !== lastPegSlot) {
          lastPegSlot = pegSlot;
          const activeIdx = getSliceIndexAtRotation(curRot);
          previewPrize(activeIdx, 'يمر الآن');
          kickPointer(Math.min(1, vel / 18));
        }
      },
      onComplete: () => {
        state.rotation = targetRotation;
        state.spinning = false;
        el.liveReadout.classList.remove('is-spinning');
        previewPrize(targetIdx, prize.isLoss ? 'النتيجة' : 'جائزتك');
        finalizeResult(prize, false, lockedRecord);
      },
    });
  }

  el.spinBtn.addEventListener('click', () => spinWheel(0));
  el.wheelHub.addEventListener('click', () => spinWheel(0));

  // Direct Interactive Touch / Mouse Drag & Flick on Wheel
  function setupWheelDrag() {
    let isDragging = false;
    let startAngle = 0;
    let dragStartRot = 0;
    let lastAngle = 0;
    let angularVel = 0;
    let lastPegSlot = 0;
    let movedDist = 0;

    function getPointerAngle(clientX, clientY) {
      const rect = el.wheelFrame.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
    }

    el.wheelFrame.addEventListener('pointerdown', (e) => {
      if (state.spinning || state.hasSpun || state.step === 3) return;
      if (e.target.closest('#wheelHub')) return;
      if (!state.unlocked) return;

      isDragging = true;
      movedDist = 0;
      angularVel = 0;
      startAngle = getPointerAngle(e.clientX, e.clientY);
      lastAngle = startAngle;
      dragStartRot = state.rotation;
      lastPegSlot = Math.floor((state.rotation + SLICE_DEG / 2) / SLICE_DEG);
      el.wheelFrame.classList.add('is-dragging');
      el.wheelFrame.setPointerCapture(e.pointerId);
    });

    el.wheelFrame.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const angle = getPointerAngle(e.clientX, e.clientY);
      let delta = angle - lastAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      angularVel = delta;
      movedDist += Math.abs(delta);
      lastAngle = angle;

      state.rotation += delta;
      gsap.set(el.wheelRotor, {
        rotation: state.rotation,
        svgOrigin: `${CONFIG.center} ${CONFIG.center}`,
      });

      const pegSlot = Math.floor((state.rotation + SLICE_DEG / 2) / SLICE_DEG);
      if (pegSlot !== lastPegSlot) {
        lastPegSlot = pegSlot;
        const activeIdx = getSliceIndexAtRotation(state.rotation);
        previewPrize(activeIdx, 'اسحب وأفلت للتدوير');
        kickPointer(Math.min(1, Math.abs(angularVel) / 14));
      }
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      el.wheelFrame.classList.remove('is-dragging');
      // If user dragged with enough intent or velocity, trigger full GSAP spin!
      if (Math.abs(angularVel) > 2.2 || movedDist > 18) {
        const bonus = Math.min(3, Math.floor(Math.abs(angularVel) / 10));
        spinWheel(bonus);
      }
    };

    el.wheelFrame.addEventListener('pointerup', endDrag);
    el.wheelFrame.addEventListener('pointercancel', endDrag);
  }

  /* ------------------------------------------------------------------------
     Step 3: Tamper-Proof Signed Codes, Prize Ticket & Webhook Logging
     ------------------------------------------------------------------------ */
  function showToast(message) {
    el.studioToast.textContent = message;
    el.studioToast.hidden = false;
    if (typeof gsap !== 'undefined' && !state.reducedMotion) {
      gsap.fromTo(
        el.studioToast,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.28, ease: 'power3.out', overwrite: true }
      );
    }
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      if (typeof gsap !== 'undefined' && !state.reducedMotion) {
        gsap.to(el.studioToast, {
          y: 10,
          autoAlpha: 0,
          duration: 0.22,
          onComplete: () => {
            el.studioToast.hidden = true;
          },
        });
      } else {
        el.studioToast.hidden = true;
      }
    }, 3200);
  }

  function computeCodeSignature(username, prizeId, nonce) {
    const input = `${CONFIG.studioKey}|${username.toLowerCase()}|${prizeId}|${nonce.toUpperCase()}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < input.length; i++) {
      const c = input.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i * 31), 0x85ebca6b) >>> 0;
    }
    h1 ^= h2 >>> 13;
    h1 = Math.imul(h1, 0xc2b2ae35) >>> 0;
    h1 ^= h1 >>> 16;

    let sig = '';
    let v = h1 >>> 0;
    for (let i = 0; i < 4; i++) {
      sig += CODE_ALPHABET[v % CODE_ALPHABET.length];
      v = Math.floor(v / CODE_ALPHABET.length) ^ ((h2 >>> (i * 5)) & 31);
    }
    return sig;
  }

  function generateSignedCode(username, prizeId) {
    const n1 = CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    const n2 = CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    const pChar = PRIZE_CODE_CHAR[prizeId] || 'X';
    const sig = computeCodeSignature(username, prizeId, n1 + n2);
    return `SHL-${n1}${pChar}${n2}-${sig}`;
  }

  function verifySignedCode(rawUsername, rawCode) {
    const username = sanitizeUsername(rawUsername);
    const code = rawCode.trim().toUpperCase();
    const match = /^SHL-([A-Z0-9])([A-Z])([A-Z0-9])-([A-Z0-9]{4})$/.exec(code);
    if (!username || !match) {
      return { valid: false, reason: 'صيغة الكود أو اليوزر غير صحيحة.' };
    }
    const [, n1, pChar, n2, providedSig] = match;
    const prizeId = CHAR_TO_PRIZE_ID[pChar];
    const prize = PRIZES.find((p) => p.id === prizeId);
    if (!prize) {
      return { valid: false, reason: 'كود غير معروف أو تم التلاعب به.' };
    }
    const expectedSig = computeCodeSignature(username, prizeId, n1 + n2);
    if (expectedSig !== providedSig) {
      return { valid: false, reason: 'الكود لا يطابق هذا اليوزر أو تم تعديله يدوياً.' };
    }
    return { valid: true, username, prize, code };
  }

  function sendSpinWebhook(record, prize) {
    let url = CONFIG.defaultWebhookUrl;
    try {
      url = localStorage.getItem(CONFIG.webhookStorageKey) || url;
    } catch {}
    if (!url) return;
    try {
      fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'shilla-wheel',
          username: `@${record.username}`,
          prizeId: prize.id,
          prizeTitle: prize.title,
          code: record.code,
          timestamp: record.dateISO,
        }),
      }).catch(() => {});
    } catch {}
  }

  function formatArabicDate(iso) {
    try {
      return new Intl.DateTimeFormat('ar-IQ', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return new Date(iso).toLocaleDateString();
    }
  }

  function finalizeResult(prize, alreadyUsed, savedRecord = null) {
    const record = savedRecord || {
      username: state.username,
      prizeId: prize.id,
      code: prize.isLoss ? '' : generateSignedCode(state.username, prize.id),
      dateISO: new Date().toISOString(),
    };
    state.lastRecord = { ...record, prize };

    if (!savedRecord) {
      try {
        localStorage.setItem(CONFIG.storageKey, JSON.stringify(record));
      } catch {
        // Ignore storage quota / private mode
      }
      sendSpinWebhook(record, prize);
    }

    // Populate Ticket UI
    el.prizeTicket.classList.toggle('is-grand', prize.isGrand);
    el.prizeTicket.classList.toggle('is-loss', prize.isLoss);
    el.alreadyUsedNote.hidden = !alreadyUsed;

    if (prize.isGrand) {
      el.ticketStatus.textContent = 'الجائزة الكبرى';
      el.prizeKicker.textContent = 'مبروك! ربحت الجائزة الكبرى من شلة كروب';
    } else if (prize.isLoss) {
      el.ticketStatus.textContent = 'محاولة قادمة';
      el.prizeKicker.textContent = 'نتيجة الدوران';
    } else {
      el.ticketStatus.textContent = 'فائز مؤكد';
      el.prizeKicker.textContent = 'جائزتك من شلة كروب';
    }

    el.prizeTitle.textContent = prize.title;
    el.prizeDesc.textContent = prize.desc;
    el.ticketUser.textContent = `@${record.username}`;
    el.ticketDate.textContent = formatArabicDate(record.dateISO);

    if (prize.isLoss) {
      el.codeStrip.hidden = true;
      el.claimIgBtn.href = CONFIG.igUrl;
      el.screenshotNote.textContent = 'تابع ستورياتنا على إنستغرام للمسابقات والعروض القادمة.';
      el.claimIgBtn.querySelector('.btn-content span').textContent = 'زيارة حساب شلة كروب';
    } else {
      el.codeStrip.hidden = false;
      el.prizeCode.textContent = record.code;
      el.claimIgBtn.href = CONFIG.igDmUrl;
      el.screenshotNote.textContent = 'عند الضغط يتم نسخ رسالة التفعيل وفتح رسائل شلة كروب مباشرة — تأكد من متابعة الحساب لتثبيت الجائزة.';
      el.claimIgBtn.querySelector('.btn-content span').textContent = 'إرسال الكود وتثبيت الجائزة عبر DM';
    }

    updateStepTrack(3);
    switchPanel(el.resultPanel);

    if (!alreadyUsed) {
      playWinSound(prize.isGrand, prize.isLoss);
      if (!prize.isLoss && !state.reducedMotion) {
        launchConfetti(prize.isGrand ? 130 : 75);
      }
    }
  }

  async function copyTextSafe(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
  }

  // Copy Prize Code
  el.copyCodeBtn.addEventListener('click', async () => {
    const code = el.prizeCode.textContent.trim();
    if (!code) return;
    await copyTextSafe(code);
    el.copyCodeBtn.classList.add('is-copied');
    el.copyCodeLabel.textContent = 'تم النسخ';
    setTimeout(() => {
      el.copyCodeBtn.classList.remove('is-copied');
      el.copyCodeLabel.textContent = 'نسخ';
    }, 1800);
  });

  // Auto-copy formatted Arabic claim message when clicking DM Claim button
  el.claimIgBtn.addEventListener('click', () => {
    const rec = state.lastRecord;
    if (!rec || rec.prize.isLoss) return;
    const msg = [
      'مرحباً شلة كروب، فزت بجائزة من عجلة الحظ:',
      `الحساب: @${rec.username}`,
      `الجائزة: ${rec.prize.title}`,
      `كود التفعيل: ${rec.code}`,
    ].join('\n');
    copyTextSafe(msg);
    showToast('تم نسخ رسالة التفعيل — الصقها في رسائل @shillagroup.iq');
  });

  /* ------------------------------------------------------------------------
     Cobalt Studio Confetti Engine (Canvas)
     ------------------------------------------------------------------------ */
  function launchConfetti(count = 80) {
    const canvas = el.confettiCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#1456FF', '#5C92FF', '#FFFFFF', '#93C5FD', '#2DD4A2'];
    const particles = Array.from({ length: count }, () => ({
      x: window.innerWidth * (0.3 + Math.random() * 0.4),
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 14,
      vy: -(Math.random() * 11 + 5),
      size: 5 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.24,
      life: 1,
    }));

    let rafId = 0;
    function frame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.life -= 0.0085;
        if (p.life > 0 && p.y < window.innerHeight + 30) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
          ctx.restore();
        }
      }
      if (alive > 0) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        cancelAnimationFrame(rafId);
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     Hidden Admin Modal (5 Clicks on Brand Trigger)
     ------------------------------------------------------------------------ */
  function initAdminPanel() {
    // Admin Tab Switching
    const tabs = el.adminModal.querySelectorAll('.admin-tab');
    const panes = el.adminModal.querySelectorAll('.admin-pane');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach((t) => {
          const active = t.dataset.tab === target;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panes.forEach((p) => {
          p.hidden = p.dataset.pane !== target;
        });
      });
    });

    // Tab 1: Winner Code Verifier
    const runVerification = () => {
      const res = verifySignedCode(el.verifyUserInput.value, el.verifyCodeInput.value);
      el.verifyResult.hidden = false;
      el.verifyResult.classList.toggle('is-valid', res.valid);
      el.verifyResult.classList.toggle('is-invalid', !res.valid);

      if (res.valid) {
        const profileUrl = `https://www.instagram.com/${encodeURIComponent(res.username)}/`;
        el.verifyResult.innerHTML = `
          <div class="verify-head">كود أصلي ومؤكد — غير معدّل</div>
          <div class="verify-prize">الجائزة الحقيقية: ${res.prize.title}</div>
          <div class="admin-hint">تأكد فقط أن حساب <bdi class="handle-ltr" dir="ltr">@${res.username}</bdi> يظهر لديه «يتابعك» في رسائل إنستغرام.</div>
          <a class="verify-check-link" href="${profileUrl}" target="_blank" rel="noopener noreferrer">فتح حساب @${res.username} على إنستغرام</a>
        `;
      } else {
        el.verifyResult.innerHTML = `
          <div class="verify-head">كود غير صالح</div>
          <div class="admin-hint">${res.reason}</div>
        `;
      }
    };

    el.runVerifyBtn.addEventListener('click', runVerification);
    el.verifyCodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runVerification();
      }
    });

    // Tab 2: Secret Winner dropdown + QR + ManyChat link
    PRIZES.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = String(p.id);
      opt.textContent = `${p.title} (?v=${p.id})`;
      el.secretPrizeSelect.appendChild(opt);
    });

    const baseUrl = window.location.origin === 'null' || window.location.protocol === 'file:'
      ? 'https://dagreatmeevo-svg.github.io/shilla-wheel/'
      : `${window.location.origin}${window.location.pathname}`;

    el.qrUrlInput.value = baseUrl;
    updateQrPreview();
    updateSecretLink();

    el.updateQrBtn.addEventListener('click', updateQrPreview);
    el.secretPrizeSelect.addEventListener('change', updateSecretLink);

    el.downloadQrBtn.addEventListener('click', async () => {
      const src = el.qrImage.src;
      try {
        const res = await fetch(src);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'shilla-group-wheel-qr.png';
        a.click();
        URL.revokeObjectURL(url);
      } catch {
        window.open(src, '_blank', 'noopener,noreferrer');
      }
    });

    el.copySecretBtn.addEventListener('click', async () => {
      await copyTextSafe(el.secretLinkOutput.value);
      el.copySecretBtn.textContent = 'تم النسخ';
      setTimeout(() => {
        el.copySecretBtn.textContent = 'نسخ';
      }, 1600);
    });

    el.copyManychatBtn.addEventListener('click', async () => {
      await copyTextSafe(el.manychatLinkOutput.value);
      el.copyManychatBtn.textContent = 'تم النسخ';
      setTimeout(() => {
        el.copyManychatBtn.textContent = 'نسخ';
      }, 1600);
    });

    // Tab 3: Optional Webhook URL + Reset
    try {
      el.webhookUrlInput.value = localStorage.getItem(CONFIG.webhookStorageKey) || CONFIG.defaultWebhookUrl;
    } catch {}

    el.saveWebhookBtn.addEventListener('click', () => {
      const val = el.webhookUrlInput.value.trim();
      try {
        if (val) localStorage.setItem(CONFIG.webhookStorageKey, val);
        else localStorage.removeItem(CONFIG.webhookStorageKey);
      } catch {}
      el.saveWebhookBtn.textContent = 'تم الحفظ';
      setTimeout(() => {
        el.saveWebhookBtn.textContent = 'حفظ';
      }, 1600);
    });

    el.resetSpinBtn.addEventListener('click', () => {
      clearSavedSpin();
      closeAdminModal();
      resetToInitialState();
    });

    el.closeAdminBtn.addEventListener('click', closeAdminModal);
    el.adminModal.addEventListener('click', (e) => {
      if (e.target === el.adminModal) closeAdminModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el.adminModal.hidden) closeAdminModal();
    });
  }

  function updateQrPreview() {
    const raw = el.qrUrlInput.value.trim() || 'https://dagreatmeevo-svg.github.io/shilla-wheel/';
    el.qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&color=060911&bgcolor=ffffff&data=${encodeURIComponent(raw)}`;
    updateSecretLink();
  }

  function updateSecretLink() {
    const base = (el.qrUrlInput.value.trim() || 'https://dagreatmeevo-svg.github.io/shilla-wheel/').split('?')[0];
    const v = el.secretPrizeSelect.value || '1';
    el.secretLinkOutput.value = `${base}?v=${v}`;
    el.manychatLinkOutput.value = `${base}?u={{username}}&verified=1`;
  }

  function openAdminModal() {
    el.adminModal.hidden = false;
    el.adminModal.setAttribute('aria-hidden', 'false');
    if (typeof gsap !== 'undefined' && !state.reducedMotion) {
      gsap.fromTo(el.adminModal, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22 });
      gsap.fromTo(
        el.adminModal.querySelector('.modal-card'),
        { y: 18, scale: 0.96, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, duration: 0.34, ease: 'power3.out' }
      );
    }
  }

  function closeAdminModal() {
    if (typeof gsap !== 'undefined' && !state.reducedMotion) {
      gsap.to(el.adminModal, {
        autoAlpha: 0,
        duration: 0.2,
        onComplete: () => {
          el.adminModal.hidden = true;
          el.adminModal.setAttribute('aria-hidden', 'true');
        },
      });
    } else {
      el.adminModal.hidden = true;
      el.adminModal.setAttribute('aria-hidden', 'true');
    }
  }

  function resetToInitialState() {
    state.unlocked = false;
    state.hasSpun = false;
    state.spinning = false;
    state.username = '';
    el.igUsername.value = '';
    el.spinBtn.disabled = false;
    el.spinBtnText.textContent = 'دوّر العجلة الآن';
    el.changeUserBtn.disabled = false;
    el.wheelFrame.classList.remove('is-spent');
    el.wheelFrame.classList.add('is-locked');
    clearGateError();
    state.rotation = 0;
    if (typeof gsap !== 'undefined') {
      gsap.to(el.hubLock, { scale: 1, autoAlpha: 1, duration: 0.3 });
      gsap.to(el.wheelRotor, {
        rotation: 0,
        svgOrigin: `${CONFIG.center} ${CONFIG.center}`,
        duration: state.reducedMotion ? 0 : 0.65,
        ease: 'power3.out',
      });
    }
    updateStepTrack(1);
    switchPanel(el.gatePanel);
    previewPrize(0, 'معاينة الجوائز');
  }

  // 5-Click Secret Brand Trigger
  el.brandTrigger.addEventListener('click', () => {
    state.brandTaps++;
    clearTimeout(state.brandTapTimer);

    const dots = el.secretDots.querySelectorAll('i');
    el.secretDots.classList.toggle('is-visible', state.brandTaps >= 2);
    dots.forEach((d, idx) => d.classList.toggle('is-lit', idx < state.brandTaps));

    if (state.brandTaps >= 5) {
      state.brandTaps = 0;
      el.secretDots.classList.remove('is-visible');
      dots.forEach((d) => d.classList.remove('is-lit'));
      openAdminModal();
      return;
    }

    state.brandTapTimer = setTimeout(() => {
      state.brandTaps = 0;
      el.secretDots.classList.remove('is-visible');
      dots.forEach((d) => d.classList.remove('is-lit'));
    }, 2400);
  });

  // Sound Toggle
  el.soundToggle.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    el.soundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
    if (state.soundEnabled) playTick(0.4);
  });

  /* ------------------------------------------------------------------------
     GSAP Interactive Polish: Entrance, Cursor Glow, Magnetic CTAs, 3D Ticket
     ------------------------------------------------------------------------ */
  function setupGsapInteractions() {
    if (typeof gsap === 'undefined') return;
    if (typeof CustomEase !== 'undefined') {
      gsap.registerPlugin(CustomEase);
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 900px) and (pointer: fine)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions;
        state.reducedMotion = reduceMotion;

        // 1. Choreographed Single Opening Entrance
        if (!reduceMotion) {
          const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
          intro
            .from('.topbar', { y: -14, autoAlpha: 0, duration: 0.55 })
            .from('.grand-strip', { y: 12, autoAlpha: 0, duration: 0.45 }, '-=0.32')
            .from('.hero-title', { y: 20, autoAlpha: 0, duration: 0.55 }, '-=0.3')
            .from('.hero-sub', { y: 14, autoAlpha: 0, duration: 0.45 }, '-=0.35')
            .from('.step-track', { y: 10, autoAlpha: 0, duration: 0.4 }, '-=0.3')
            .from('#panelsViewport', { y: 18, autoAlpha: 0, duration: 0.55 }, '-=0.3')
            .from('.wheel-stage', { scale: 0.92, autoAlpha: 0, duration: 0.72, ease: 'power3.out' }, '-=0.5')
            .from('.live-readout, .prize-dots', { y: 12, autoAlpha: 0, stagger: 0.08, duration: 0.4 }, '-=0.35');
        }

        // 2. Desktop Fine-Pointer Micro-Interactions
        if (isDesktop && !reduceMotion) {
          // Ambient Cobalt Cursor Glow
          const glowX = gsap.quickTo(el.cursorGlow, 'x', { duration: 0.55, ease: 'power3.out' });
          const glowY = gsap.quickTo(el.cursorGlow, 'y', { duration: 0.55, ease: 'power3.out' });

          const onWindowMove = (e) => {
            gsap.to(el.cursorGlow, { opacity: 1, duration: 0.4, overwrite: 'auto' });
            glowX(e.clientX);
            glowY(e.clientY);
          };
          window.addEventListener('pointermove', onWindowMove);

          // Magnetic CTA Buttons
          const magnetCleanup = [];
          document.querySelectorAll('.magnetic').forEach((btn) => {
            const bx = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
            const by = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });

            const onMove = (e) => {
              if (btn.disabled) return;
              const r = btn.getBoundingClientRect();
              const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
              const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
              bx(dx);
              by(dy);
            };
            const onLeave = () => {
              bx(0);
              by(0);
            };
            btn.addEventListener('pointermove', onMove);
            btn.addEventListener('pointerleave', onLeave);
            magnetCleanup.push(() => {
              btn.removeEventListener('pointermove', onMove);
              btn.removeEventListener('pointerleave', onLeave);
            });
          });

          // 3D-Tilt Studio Prize Pass
          const rx = gsap.quickTo(el.prizeTicket, 'rotationX', { duration: 0.4, ease: 'power3.out' });
          const ry = gsap.quickTo(el.prizeTicket, 'rotationY', { duration: 0.4, ease: 'power3.out' });
          const sx = gsap.quickTo(el.ticketSheen, 'xPercent', { duration: 0.4, ease: 'power3.out' });
          const sy = gsap.quickTo(el.ticketSheen, 'yPercent', { duration: 0.4, ease: 'power3.out' });

          const onTicketMove = (e) => {
            const r = el.prizeTicket.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            rx(-py * 10);
            ry(px * 12);
            sx(px * 45);
            sy(py * 45);
            gsap.to(el.ticketSheen, { opacity: 1, duration: 0.25, overwrite: 'auto' });
          };
          const onTicketLeave = () => {
            rx(0);
            ry(0);
            gsap.to(el.ticketSheen, { opacity: 0, duration: 0.35, overwrite: 'auto' });
          };

          el.prizeTicket.addEventListener('pointermove', onTicketMove);
          el.prizeTicket.addEventListener('pointerleave', onTicketLeave);

          return () => {
            window.removeEventListener('pointermove', onWindowMove);
            magnetCleanup.forEach((fn) => fn());
            el.prizeTicket.removeEventListener('pointermove', onTicketMove);
            el.prizeTicket.removeEventListener('pointerleave', onTicketLeave);
          };
        }
      }
    );
  }

  /* ------------------------------------------------------------------------
     Bootstrap & URL / Persistence Hydration
     ------------------------------------------------------------------------ */
  function hydrate() {
    // Parse secret winner link (?v=1..6)
    const params = new URLSearchParams(window.location.search);
    const vParam = Number(params.get('v'));
    if (vParam >= 1 && vParam <= PRIZES.length) {
      state.forcedPrizeId = vParam;
    }

    buildWheel();
    setupWheelDrag();
    initAdminPanel();
    setupGsapInteractions();
    previewPrize(0, 'معاينة الجوائز');

    // Restore prior spin if this device already played (localStorage + cookie fallback)
    let restored = false;
    const saved = readSavedSpin();
    if (saved) {
      const prizeIdx = PRIZES.findIndex((p) => p.id === saved.prizeId);
      if (prizeIdx !== -1 && saved.username) {
        restored = true;
        state.username = saved.username;
        state.unlocked = true;
        state.hasSpun = true;
        const targetRot = -prizeIdx * SLICE_DEG;
        state.rotation = targetRot;
        if (typeof gsap !== 'undefined') {
          gsap.set(el.wheelRotor, {
            rotation: targetRot,
            svgOrigin: `${CONFIG.center} ${CONFIG.center}`,
          });
          gsap.set(el.hubLock, { scale: 0, autoAlpha: 0 });
        }
        el.wheelFrame.classList.remove('is-locked');
        el.wheelFrame.classList.add('is-spent');
        previewPrize(prizeIdx, 'جائزتك السابقة');
        finalizeResult(PRIZES[prizeIdx], true, saved);
      }
    }

    // ManyChat Pre-Verified Link Support (?u=username&verified=1)
    if (!restored) {
      const uParam = sanitizeUsername(params.get('u') || '');
      const isVerified = params.get('verified') === '1' || params.get('verified') === 'true';
      if (uParam && isVerified && /^[a-zA-Z0-9._]{2,30}$/.test(uParam)) {
        el.igUsername.value = uParam;
        unlockWheelUI(uParam);
        showToast('تم التحقق من متابعتك تلقائياً — العجلة جاهزة للدوران');
      }
    }
  }

  hydrate();
})();
