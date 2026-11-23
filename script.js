/**
 * Privacy-First Password Security Checker
 * Pure Vanilla JavaScript (Zero External Dependencies)
 * 
 * Security Principles:
 * 1. 암호학적 난수 생성기 사용 - only window.crypto.getRandomValues()
 * 2. ZERO network requests during password strength evaluation and generation
 * 3. k-Anonymity breach detection via SHA-1 (crypto.subtle.digest), sending ONLY the first 5 hex characters
 * 4. Local hash suffix comparison in browser (uppercase match)
 * 5. NEVER console.log or store passwords in localStorage/sessionStorage
 */

// ==========================================
// 1. DOM Elements & State Management
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initTabs();
  initIntegratedDiagnosis();
  initPasswordGenerator();
});

// Toast notification helper
function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.2s ease';
    setTimeout(() => toast.remove(), 200);
  }, duration);
}

// ==========================================
// 2. Theme Toggle (Dark / Light)
// ==========================================
function initTheme() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('pwd_theme') || 'dark';

  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('pwd_theme', next);
    showToast(`${next === 'dark' ? '다크' : '라이트'} 모드로 전환되었습니다.`, 'info', 1800);
  });
}

// ==========================================
// 3. Tab Navigation
// ==========================================
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTabId = btn.getAttribute('data-tab');

      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const targetPanel = document.getElementById(targetTabId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });
}

// Helper to switch tab programmatically
function switchTab(tabId) {
  const targetBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  if (targetBtn) {
    targetBtn.click();
  }
}

// ==========================================
// 4. Tab 1: Integrated Diagnosis (Strength + Breach)
// ==========================================
function initIntegratedDiagnosis() {
  const input = document.getElementById('strengthInput');
  const toggleBtn = document.getElementById('toggleStrengthPassword');
  const strengthBar = document.getElementById('strengthBar');
  const strengthText = document.getElementById('strengthText');
  const entropyScore = document.getElementById('entropyScore');
  const crackTimeEstimate = document.getElementById('crackTimeEstimate');
  const recommendationList = document.getElementById('recommendationList');

  const btnExecute = document.getElementById('btnExecuteBreachCheck');
  const chkAddPadding = document.getElementById('chkAddPadding');

  const pipePassword = document.getElementById('pipePassword');
  const pipeHash = document.getElementById('pipeHash');
  const pipePrefix = document.getElementById('pipePrefix');
  const pipeSuffix = document.getElementById('pipeSuffix');

  const btnToggleHashMask = document.getElementById('btnToggleHashMask');
  const hashToggleIcon = document.getElementById('hashToggleIcon');
  const hashToggleText = document.getElementById('hashToggleText');
  const pipeHashScope = document.getElementById('pipeHashScope');

  const btnTogglePrefixMask = document.getElementById('btnTogglePrefixMask');
  const prefixToggleIcon = document.getElementById('prefixToggleIcon');
  const prefixToggleText = document.getElementById('prefixToggleText');
  const pipePrefixScope = document.getElementById('pipePrefixScope');

  const btnToggleSuffixMask = document.getElementById('btnToggleSuffixMask');
  const suffixToggleIcon = document.getElementById('suffixToggleIcon');
  const suffixToggleText = document.getElementById('suffixToggleText');
  const pipeSuffixScope = document.getElementById('pipeSuffixScope');

  const btnToggleAllPipeline = document.getElementById('btnToggleAllPipeline');
  const allToggleIcon = document.getElementById('allToggleIcon');
  const allToggleText = document.getElementById('allToggleText');

  // CAPTCHA Modal elements
  const captchaModal = document.getElementById('captchaModal');
  const captchaCanvas = document.getElementById('captchaCanvas');
  const captchaInput = document.getElementById('captchaInput');
  const captchaError = document.getElementById('captchaError');
  const btnRefreshCaptcha = document.getElementById('btnRefreshCaptcha');
  const btnCancelCaptcha = document.getElementById('btnCancelCaptcha');
  const btnSubmitCaptcha = document.getElementById('btnSubmitCaptcha');

  let currentCaptchaCode = '';
  let pendingRevealCallback = null;

  function generateCaptcha() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    const buffer = new Uint8Array(5);
    window.crypto.getRandomValues(buffer);

    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars[buffer[i] % chars.length];
    }
    currentCaptchaCode = code;

    drawCaptcha(code);
    if (captchaInput) {
      captchaInput.value = '';
      setTimeout(() => captchaInput.focus(), 50);
    }
    if (captchaError) {
      captchaError.classList.add('hidden');
      captchaError.textContent = '';
    }
  }

  function drawCaptcha(code) {
    if (!captchaCanvas) return;
    const ctx = captchaCanvas.getContext('2d');
    const width = captchaCanvas.width;
    const height = captchaCanvas.height;

    // Background
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, width, height);

    // Random background noise lines
    const lineBuffer = new Uint8Array(12);
    window.crypto.getRandomValues(lineBuffer);
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(${100 + lineBuffer[i * 3]}, ${100 + lineBuffer[i * 3 + 1]}, ${180 + (lineBuffer[i * 3 + 2] % 75)}, 0.35)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lineBuffer[i * 3] % width, lineBuffer[i * 3 + 1] % height);
      ctx.lineTo(width - (lineBuffer[i * 3 + 2] % width), height - (lineBuffer[i * 3] % height));
      ctx.stroke();
    }

    // Random noise dots
    const dotBuffer = new Uint8Array(30);
    window.crypto.getRandomValues(dotBuffer);
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.beginPath();
      ctx.arc(dotBuffer[i * 2] % width, dotBuffer[i * 2 + 1] % height, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Render characters with distortion
    const angleBuffer = new Uint8Array(5);
    window.crypto.getRandomValues(angleBuffer);

    ctx.font = 'bold 28px Consolas, monospace';
    ctx.textBaseline = 'middle';

    const charSpacing = (width - 40) / 5;
    for (let i = 0; i < 5; i++) {
      const char = code[i];
      const angle = ((angleBuffer[i] % 40) - 20) * (Math.PI / 180);
      const x = 24 + i * charSpacing;
      const y = height / 2 + ((angleBuffer[i] % 10) - 5);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = (i % 2 === 0) ? '#38bdf8' : '#34d399';
      ctx.shadowColor = 'rgba(56, 189, 248, 0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
  }

  function requireCaptchaBeforeReveal(onSuccess) {
    pendingRevealCallback = onSuccess;
    if (captchaModal) {
      captchaModal.classList.remove('hidden');
      generateCaptcha();
    }
  }

  function closeCaptchaModal() {
    if (captchaModal) {
      captchaModal.classList.add('hidden');
    }
    pendingRevealCallback = null;
  }

  if (btnRefreshCaptcha) {
    btnRefreshCaptcha.addEventListener('click', generateCaptcha);
  }

  if (btnCancelCaptcha) {
    btnCancelCaptcha.addEventListener('click', closeCaptchaModal);
  }

  const handleCaptchaSubmit = () => {
    const entered = (captchaInput ? captchaInput.value : '').trim().toUpperCase();
    if (!entered) {
      if (captchaError) {
        captchaError.textContent = '인증 코드를 입력해주세요.';
        captchaError.classList.remove('hidden');
      }
      return;
    }

    if (entered === currentCaptchaCode) {
      const callback = pendingRevealCallback;
      closeCaptchaModal();
      if (callback) callback();
      showToast('✅ 보안 인증 성공: 요청한 암호화 정보가 표시되었습니다.', 'success', 2500);
    } else {
      if (captchaError) {
        captchaError.textContent = '❌ 인증 코드가 일치하지 않습니다. 다시 입력해주세요.';
        captchaError.classList.remove('hidden');
      }
      generateCaptcha();
    }
  };

  if (btnSubmitCaptcha) {
    btnSubmitCaptcha.addEventListener('click', handleCaptchaSubmit);
  }

  if (captchaInput) {
    captchaInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleCaptchaSubmit();
      }
    });
  }

  const resultCard = document.getElementById('resultCard');
  const resultIcon = document.getElementById('resultIcon');
  const resultTitle = document.getElementById('resultTitle');
  const resultSubtitle = document.getElementById('resultSubtitle');
  const resultBody = document.getElementById('resultBody');

  // Pipeline masking states (Default: all hidden/masked)
  let currentHash = '';
  let currentPrefix = '';
  let currentSuffix = '';

  let isHashVisible = false;
  let isPrefixVisible = false;
  let isSuffixVisible = false;
  let isResultPrefixVisible = false;

  function buildResultPrefixTokenHtml() {
    const text = isResultPrefixVisible ? currentPrefix : '•••••';
    const btnLabel = isResultPrefixVisible ? '🔒 가리기' : '👁️ 확인';
    return `<span class="masked-code-token" id="resultPrefixToken" title="클릭하여 접두사 확인"><span id="resultPrefixSpan">${text}</span> <button type="button" class="btn-token-verify" id="btnRevealResultPrefix">${btnLabel}</button></span>`;
  }

  function attachResultPrefixToggle() {
    const btn = document.getElementById('btnRevealResultPrefix');
    const token = document.getElementById('resultPrefixToken');
    const span = document.getElementById('resultPrefixSpan');
    if (!btn || !token || !span) return;

    const handleToggle = () => {
      if (!currentPrefix) return;
      if (!isResultPrefixVisible) {
        requireCaptchaBeforeReveal(() => {
          isResultPrefixVisible = true;
          span.textContent = currentPrefix;
          span.style.letterSpacing = 'normal';
          btn.textContent = '🔒 가리기';
        });
      } else {
        isResultPrefixVisible = false;
        span.textContent = '•••••';
        span.style.letterSpacing = '0.15em';
        btn.textContent = '👁️ 확인';
      }
    };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleToggle();
    });
    token.addEventListener('click', handleToggle);
  }

  function renderHashDisplay() {
    if (!currentHash) {
      pipeHash.textContent = '----------------------------------------';
      pipeHash.style.letterSpacing = 'normal';
      if (pipeHashScope) pipeHashScope.textContent = '🔒 기본 마스킹 보호 중';
      if (hashToggleText) hashToggleText.textContent = '확인';
      if (hashToggleIcon) hashToggleIcon.textContent = '👁️';
      return;
    }

    if (!isHashVisible) {
      pipeHash.textContent = '•'.repeat(40);
      pipeHash.style.letterSpacing = '0.08em';
      if (pipeHashScope) pipeHashScope.textContent = '🔒 해시 40자리 마스킹 보호 중 (클릭 시 확인)';
      if (hashToggleText) hashToggleText.textContent = '확인';
      if (hashToggleIcon) hashToggleIcon.textContent = '👁️';
    } else {
      pipeHash.textContent = currentHash;
      pipeHash.style.letterSpacing = 'normal';
      if (pipeHashScope) pipeHashScope.textContent = '👁️ 로컬 계산 SHA-1 해시 40자리 (클릭 시 마스킹)';
      if (hashToggleText) hashToggleText.textContent = '가리기';
      if (hashToggleIcon) hashToggleIcon.textContent = '🔒';
    }
  }

  function renderPrefixDisplay() {
    if (!currentPrefix) {
      pipePrefix.textContent = '-----';
      pipePrefix.style.letterSpacing = 'normal';
      if (pipePrefixScope) pipePrefixScope.textContent = '🌐 GET .../range/{prefix}';
      if (prefixToggleText) prefixToggleText.textContent = '확인';
      if (prefixToggleIcon) prefixToggleIcon.textContent = '👁️';
      return;
    }

    if (!isPrefixVisible) {
      pipePrefix.textContent = '•••••';
      pipePrefix.style.letterSpacing = '0.2em';
      if (pipePrefixScope) pipePrefixScope.textContent = '🔒 접두사 마스킹 보호 중 (클릭 시 확인)';
      if (prefixToggleText) prefixToggleText.textContent = '확인';
      if (prefixToggleIcon) prefixToggleIcon.textContent = '👁️';
    } else {
      pipePrefix.textContent = currentPrefix;
      pipePrefix.style.letterSpacing = 'normal';
      if (pipePrefixScope) pipePrefixScope.textContent = `🌐 GET .../range/${currentPrefix}`;
      if (prefixToggleText) prefixToggleText.textContent = '가리기';
      if (prefixToggleIcon) prefixToggleIcon.textContent = '🔒';
    }
  }

  function renderSuffixDisplay() {
    if (!currentSuffix) {
      pipeSuffix.textContent = '-----------------------------------';
      pipeSuffix.style.letterSpacing = 'normal';
      if (pipeSuffixScope) pipeSuffixScope.textContent = '🔒 기본 마스킹 보호 중';
      if (suffixToggleText) suffixToggleText.textContent = '확인';
      if (suffixToggleIcon) suffixToggleIcon.textContent = '👁️';
      return;
    }

    if (!isSuffixVisible) {
      pipeSuffix.textContent = '•'.repeat(35);
      pipeSuffix.style.letterSpacing = '0.12em';
      if (pipeSuffixScope) pipeSuffixScope.textContent = '🔒 접미사 35자리 마스킹 보호 중 (클릭 시 확인)';
      if (suffixToggleText) suffixToggleText.textContent = '확인';
      if (suffixToggleIcon) suffixToggleIcon.textContent = '👁️';
    } else {
      pipeSuffix.textContent = currentSuffix;
      pipeSuffix.style.letterSpacing = 'normal';
      if (pipeSuffixScope) pipeSuffixScope.textContent = '👁️ 로컬 해시 접미사 35자리 노출 중 (클릭 시 마스킹)';
      if (suffixToggleText) suffixToggleText.textContent = '가리기';
      if (suffixToggleIcon) suffixToggleIcon.textContent = '🔒';
    }
  }

  function updateAllToggleState() {
    const allVisible = isHashVisible && isPrefixVisible && isSuffixVisible;
    if (allToggleText) allToggleText.textContent = allVisible ? '전체 가리기' : '전체 확인';
    if (allToggleIcon) allToggleIcon.textContent = allVisible ? '🔒' : '👁️';
  }

  function renderAllPipelineDisplays() {
    renderHashDisplay();
    renderPrefixDisplay();
    renderSuffixDisplay();
    updateAllToggleState();
  }

  function resetBreachResultCard() {
    isResultPrefixVisible = false;
    if (!resultCard) return;
    resultCard.className = 'result-card ready';
    if (resultIcon) resultIcon.textContent = '🔍';
    if (resultTitle) resultTitle.textContent = '유출 조회 대기 중';
    if (resultSubtitle) resultSubtitle.textContent = '비밀번호를 입력한 후 상단의 [유출 여부 확인하기] 버튼을 누르세요.';
    if (resultBody) {
      resultBody.innerHTML = `
        <p class="text-sm text-muted">
          Have I Been Pwned(HIBP) 9억+ 개 유출 DB 대조 시, 비밀번호 원문이나 전체 해시는 전송되지 않고 오직 앞 5글자만 전송됩니다.
        </p>
      `;
    }
  }

  const toggleHashMask = () => {
    if (!currentHash) {
      showToast('먼저 확인할 비밀번호를 입력해주세요.', 'info');
      return;
    }
    if (!isHashVisible) {
      requireCaptchaBeforeReveal(() => {
        isHashVisible = true;
        renderHashDisplay();
        updateAllToggleState();
      });
    } else {
      isHashVisible = false;
      renderHashDisplay();
      updateAllToggleState();
    }
  };

  const togglePrefixMask = () => {
    if (!currentPrefix) {
      showToast('먼저 확인할 비밀번호를 입력해주세요.', 'info');
      return;
    }
    if (!isPrefixVisible) {
      requireCaptchaBeforeReveal(() => {
        isPrefixVisible = true;
        renderPrefixDisplay();
        updateAllToggleState();
      });
    } else {
      isPrefixVisible = false;
      renderPrefixDisplay();
      updateAllToggleState();
    }
  };

  const toggleSuffixMask = () => {
    if (!currentSuffix) {
      showToast('먼저 확인할 비밀번호를 입력해주세요.', 'info');
      return;
    }
    if (!isSuffixVisible) {
      requireCaptchaBeforeReveal(() => {
        isSuffixVisible = true;
        renderSuffixDisplay();
        updateAllToggleState();
      });
    } else {
      isSuffixVisible = false;
      renderSuffixDisplay();
      updateAllToggleState();
    }
  };

  const toggleAllMask = () => {
    if (!currentHash && !currentPrefix && !currentSuffix) {
      showToast('먼저 확인할 비밀번호를 입력해주세요.', 'info');
      return;
    }
    const anyHidden = !isHashVisible || !isPrefixVisible || !isSuffixVisible;
    if (anyHidden) {
      requireCaptchaBeforeReveal(() => {
        isHashVisible = true;
        isPrefixVisible = true;
        isSuffixVisible = true;
        renderAllPipelineDisplays();
      });
    } else {
      isHashVisible = false;
      isPrefixVisible = false;
      isSuffixVisible = false;
      renderAllPipelineDisplays();
      showToast('파이프라인 단계가 모두 마스킹되었습니다.', 'info', 1800);
    }
  };

  if (btnToggleHashMask) btnToggleHashMask.addEventListener('click', toggleHashMask);
  if (pipeHash) pipeHash.addEventListener('click', toggleHashMask);

  if (btnTogglePrefixMask) btnTogglePrefixMask.addEventListener('click', togglePrefixMask);
  if (pipePrefix) pipePrefix.addEventListener('click', togglePrefixMask);

  if (btnToggleSuffixMask) btnToggleSuffixMask.addEventListener('click', toggleSuffixMask);
  if (pipeSuffix) pipeSuffix.addEventListener('click', toggleSuffixMask);

  if (btnToggleAllPipeline) btnToggleAllPipeline.addEventListener('click', toggleAllMask);

  // Toggle visibility
  toggleBtn.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    toggleBtn.querySelector('.eye-show').classList.toggle('hidden', isPassword);
    toggleBtn.querySelector('.eye-hide').classList.toggle('hidden', !isPassword);
  });

  // Evaluate on input and update pipeline
  input.addEventListener('input', async () => {
    const pwd = input.value;
    const analysis = analyzePasswordStrength(pwd);

    updateStrengthUI(analysis, strengthBar, strengthText, entropyScore, crackTimeEstimate, recommendationList);
    btnExecute.disabled = pwd.length === 0;

    resetBreachResultCard();

    if (!pwd) {
      pipePassword.textContent = '••••••••';
      currentHash = '';
      currentPrefix = '';
      currentSuffix = '';
      isHashVisible = false;
      isPrefixVisible = false;
      isSuffixVisible = false;
      renderAllPipelineDisplays();
      return;
    }

    pipePassword.textContent = '•'.repeat(Math.min(pwd.length, 16));
    const fullHash = await calculateSHA1(pwd);
    const prefix = fullHash.substring(0, 5).toUpperCase();
    const suffix = fullHash.substring(5).toUpperCase();

    currentHash = fullHash;
    currentPrefix = prefix;
    currentSuffix = suffix;
    isHashVisible = false;
    isPrefixVisible = false;
    isSuffixVisible = false;
    renderAllPipelineDisplays();
  });

  // Execute breach check
  btnExecute.addEventListener('click', async () => {
    const pwd = input.value;
    if (!pwd) {
      showToast('유출 여부를 확인할 비밀번호를 입력해주세요.', 'warning');
      input.focus();
      return;
    }

    btnExecute.disabled = true;
    btnExecute.innerHTML = `
      <svg class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="12" y1="2" x2="12" y2="6"></line>
        <line x1="12" y1="18" x2="12" y2="22"></line>
        <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
        <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
        <line x1="2" y1="12" x2="6" y2="12"></line>
        <line x1="18" y1="12" x2="22" y2="12"></line>
        <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
        <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
      </svg>
      조회 중...
    `;

    try {
      const fullHash = await calculateSHA1(pwd);
      const prefix = fullHash.substring(0, 5).toUpperCase();
      const suffix = fullHash.substring(5).toUpperCase();

      pipePassword.textContent = '•'.repeat(Math.min(pwd.length, 16));
      currentHash = fullHash;
      currentPrefix = prefix;
      currentSuffix = suffix;
      renderAllPipelineDisplays();

      // Transmit ONLY 5 chars to HIBP API
      const url = `https://api.pwnedpasswords.com/range/${prefix}`;
      const headers = {};
      if (chkAddPadding && chkAddPadding.checked) {
        headers['Add-Padding'] = 'true';
      }

      const response = await fetch(url, { headers });
      if (!response.ok) {
        throw new Error(`HIBP API 응답 실패: HTTP ${response.status}`);
      }

      const responseText = await response.text();
      const lines = responseText.split('\n');
      let breachCount = 0;
      let matched = false;

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;
        const [itemSuffix, countStr] = line.split(':');
        if (itemSuffix && itemSuffix.toUpperCase() === suffix) {
          matched = true;
          breachCount = parseInt(countStr, 10) || 0;
          break;
        }
      }

      if (matched && breachCount > 0) {
        resultCard.className = 'result-card danger';
        resultIcon.innerHTML = '⚠️';
        resultTitle.textContent = '주의: 유출 이력이 확인되었습니다!';
        resultSubtitle.textContent = `과거 공공 데이터 유출 사고에서 유출된 기록이 있습니다.`;
        resultBody.innerHTML = `
          <p>Have I Been Pwned 데이터베이스에 총 <strong class="breach-count-highlight">${breachCount.toLocaleString()}회</strong> 노출되었습니다.</p>
          <p style="margin-top: 8px;"><strong>권장 조치:</strong> 이 비밀번호는 이미 해커들의 사전 공격 목록에 존재합니다. 절대 사용하지 마세요!</p>
          <div style="margin-top: 10px; font-size: 0.82rem; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <span>API 전송 주소: <code>https://api.pwnedpasswords.com/range/</code></span>
            ${buildResultPrefixTokenHtml()}
            <span>(오직 앞 5글자만 전송)</span>
          </div>
        `;
        attachResultPrefixToggle();
        showToast(`⚠️ 유출 이력 감지: ${breachCount.toLocaleString()}회 노출`, 'warning', 4000);
      } else {
        resultCard.className = 'result-card safe';
        resultIcon.innerHTML = '🛡️';
        resultTitle.textContent = '안전: 유출 이력이 발견되지 않았습니다.';
        resultSubtitle.textContent = 'Have I Been Pwned 9억+ 개 유출 DB에 등록되어 있지 않습니다.';
        resultBody.innerHTML = `
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 8px;">
            <span>해시 접두사(</span>
            ${buildResultPrefixTokenHtml()}
            <span>) 그룹의 수백 개 후보군 중 일치하는 접미사가 브라우저 로컬 대조 결과 없습니다.</span>
          </div>
          <p style="margin-top: 8px; font-size: 0.85rem; color: var(--text-muted);">
            ※ 과거 유출 이력이 없음을 의미하며, 신규 해킹 위험까지 완전히 보장하는 것은 아닙니다.
          </p>
        `;
        attachResultPrefixToggle();
        showToast('✅ 유출 데이터베이스에서 발견되지 않았습니다.', 'success', 3000);
      }
    } catch (err) {
      resultCard.className = 'result-card error';
      resultIcon.innerHTML = '❌';
      resultTitle.textContent = '조회 중 오류가 발생했습니다.';
      resultSubtitle.textContent = '네트워크 연결 상태를 확인하고 다시 시도해주세요.';
      resultBody.innerHTML = `
        <p>오류 원인: ${escapeHtml(err.message)}</p>
        <p style="margin-top: 8px; font-size: 0.85rem; color: var(--text-muted);">
          ※ 보안 원칙에 따라 네트워크 장애 발생 시 임의로 '안전'하다고 보고하지 않습니다.
        </p>
      `;
      showToast('API 요청 중 오류가 발생했습니다.', 'warning');
    } finally {
      btnExecute.disabled = false;
      btnExecute.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        유출 여부 확인하기 (k-익명성)
      `;
    }
  });
}

/**
 * Pure local password analysis
 * Strictly in-memory, zero network
 */
function analyzePasswordStrength(password) {
  const len = password.length;

  if (len === 0) {
    return {
      score: 0,
      grade: '입력 대기 중',
      gradeClass: 'grade-none',
      widthClass: 'width-0',
      entropy: 0,
      crackTime: '-',
      lengthMet: false,
      hasUpper: false,
      hasLower: false,
      hasNumber: false,
      hasSpecial: false,
      patternClean: true,
      recommendations: ['비밀번호를 입력하면 실시간 보안 분석 결과가 표시됩니다.']
    };
  }

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  // Common pattern checks
  const lowerPwd = password.toLowerCase();
  const commonWeakPatterns = [
    'password', '123456', '12345678', 'qwerty', 'admin', 'welcome', 'login', 'abc123',
    'pass123', 'qwer', 'asdf', 'zxcv', 'iloveyou', 'sunshine', 'princess', 'football'
  ];

  let patternDetected = false;
  let patternWarning = '';

  // 1. Common words
  for (const pat of commonWeakPatterns) {
    if (lowerPwd.includes(pat)) {
      patternDetected = true;
      patternWarning = `흔히 알려진 취약 단어("${pat}")가 포함되어 있습니다.`;
      break;
    }
  }

  // 2. Sequential repeats (e.g. 'aaa', '111')
  if (!patternDetected && /(.)\1{2,}/.test(password)) {
    patternDetected = true;
    patternWarning = '동일한 문자가 3회 이상 연속 반복됩니다.';
  }

  // 3. Simple numeric / keyboard sequence (e.g. '1234', 'abcd')
  if (!patternDetected) {
    const sequences = ['0123456789', '9876543210', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    for (const seq of sequences) {
      for (let i = 0; i <= seq.length - 4; i++) {
        const sub = seq.substring(i, i + 4);
        if (lowerPwd.includes(sub)) {
          patternDetected = true;
          patternWarning = `연속된 키보드 또는 숫자 순서("${sub}")가 포함되어 있습니다.`;
          break;
        }
      }
      if (patternDetected) break;
    }
  }

  // Calculate pool size for entropy
  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSpecial) poolSize += 33;
  if (poolSize === 0) poolSize = 1;

  // Information entropy E = L * log2(poolSize)
  const entropy = Math.round(len * Math.log2(poolSize));

  // Base score calculation (0 - 100)
  let score = 0;

  // Length points
  if (len >= 8) score += 20;
  if (len >= 12) score += 20;
  if (len >= 16) score += 15;

  // Character variety points
  const charVarieties = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
  score += charVarieties * 10;

  // Penalty for patterns
  if (patternDetected) {
    score = Math.max(10, score - 30);
  }

  if (len < 6) {
    score = Math.min(score, 15);
  }

  // Grade classification
  let grade = 'Very Weak (매우 취약)';
  let gradeClass = 'grade-very-weak';
  let widthClass = 'width-20';

  if (score >= 85 && len >= 12 && !patternDetected) {
    grade = 'Very Strong (매우 안전)';
    gradeClass = 'grade-very-strong';
    widthClass = 'width-100';
  } else if (score >= 65 && len >= 10) {
    grade = 'Strong (안전)';
    gradeClass = 'grade-strong';
    widthClass = 'width-80';
  } else if (score >= 45 && len >= 8) {
    grade = 'Fair (보통)';
    gradeClass = 'grade-fair';
    widthClass = 'width-60';
  } else if (score >= 25) {
    grade = 'Weak (취약)';
    gradeClass = 'grade-weak';
    widthClass = 'width-40';
  }

  // Crack time estimation (assuming modern 10^10 hashes/sec offline brute-force)
  const combinations = Math.pow(poolSize, len);
  const seconds = combinations / (1e10);
  const crackTime = formatCrackTime(seconds);

  // Recommendations
  const recommendations = [];

  // XSS & SQL Injection pattern defense check & feedback
  const hasInjectionPayload = /(?:<script|SELECT\s+|UNION\s+|DROP\s+TABLE|--|\bOR\s+['"]?1['"]?\s*=\s*['"]?1|javascript:|onerror=|onload=|<svg|<img)/i.test(password);
  if (hasInjectionPayload) {
    recommendations.push('🛡️ 주입(XSS/SQLi) 패턴 방어: 입력된 특수문자는 브라우저 메모리 상에서 안전한 순수 문자열 리터럴로만 취급되며, HTML이나 SQL 명령어로 절대 파싱·실행되지 않고 무력화됩니다.');
  }

  if (len < 8) {
    recommendations.push('비밀번호 길이를 최소 8자(권장 12자 이상)로 늘려주세요.');
  } else if (len < 12) {
    recommendations.push('길이가 12자 이상이면 무차별 대입 공격에 훨씬 안전해집니다.');
  }

  if (!hasUpper) recommendations.push('대문자(A-Z)를 최소 1개 이상 추가하세요.');
  if (!hasLower) recommendations.push('소문자(a-z)를 최소 1개 이상 추가하세요.');
  if (!hasNumber) recommendations.push('숫자(0-9)를 포함하여 조합 복잡도를 높이세요.');
  if (!hasSpecial) recommendations.push('특수문자(!@#$%^&*...)를 추가하면 엔트로피가 크게 증가합니다.');

  if (patternDetected) {
    recommendations.push(`⚠️ 패턴 감지: ${patternWarning}`);
  }

  if (recommendations.length === 0) {
    recommendations.push('🎉 훌륭합니다! 길이와 복잡도, 무작위성이 모두 우수한 비밀번호입니다.');
  }

  return {
    score,
    grade,
    gradeClass,
    widthClass,
    entropy,
    crackTime,
    lengthMet: len >= 8,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
    patternClean: !patternDetected,
    recommendations
  };
}

function formatCrackTime(seconds) {
  if (seconds < 0.001) return '즉시 (1밀리초 미만)';
  if (seconds < 1) return '1초 미만';
  if (seconds < 60) return `약 ${Math.round(seconds)}초`;
  if (seconds < 3600) return `약 ${Math.round(seconds / 60)}분`;
  if (seconds < 86400) return `약 ${Math.round(seconds / 3600)}시간`;
  if (seconds < 2592000) return `약 ${Math.round(seconds / 86400)}일`;
  if (seconds < 31536000) return `약 ${Math.round(seconds / 2592000)}개월`;
  if (seconds < 3153600000) return `약 ${Math.round(seconds / 31536000)}년`;
  return '수억 년 이상 (현존 슈퍼컴퓨터로 해독 불가)';
}

function updateStrengthUI(analysis, bar, text, entropyEl, crackEl, recList) {
  text.textContent = analysis.grade;
  text.className = `strength-grade ${analysis.gradeClass}`;

  bar.className = `meter-bar-fill ${analysis.widthClass}`;

  entropyEl.textContent = `추정 엔트로피: ${analysis.entropy} bits`;
  crackEl.textContent = `무차별 대입 소요 시간: ${analysis.crackTime}`;

  // Update criteria items
  updateCriteriaItem('crit-length', analysis.lengthMet, `${document.getElementById('strengthInput').value.length}자`);
  updateCriteriaItem('crit-upper', analysis.hasUpper, analysis.hasUpper ? '포함됨' : '미포함');
  updateCriteriaItem('crit-lower', analysis.hasLower, analysis.hasLower ? '포함됨' : '미포함');
  updateCriteriaItem('crit-number', analysis.hasNumber, analysis.hasNumber ? '포함됨' : '미포함');
  updateCriteriaItem('crit-special', analysis.hasSpecial, analysis.hasSpecial ? '포함됨' : '미포함');
  updateCriteriaItem('crit-pattern', analysis.patternClean, analysis.patternClean ? '안전' : '패턴 감지');

  // Update recommendations
  recList.innerHTML = '';
  analysis.recommendations.forEach(rec => {
    const li = document.createElement('li');
    li.textContent = rec;
    recList.appendChild(li);
  });
}

function updateCriteriaItem(elementId, isMet, statusText) {
  const item = document.getElementById(elementId);
  if (!item) return;

  const icon = item.querySelector('.criteria-icon');
  const status = item.querySelector('.crit-status');

  item.classList.toggle('met', isMet);
  if (icon) icon.textContent = isMet ? '✓' : '✕';
  if (status) status.textContent = statusText;
}

// ==========================================
// 5. Tab 2: Secure Password Generator
// ==========================================
function initPasswordGenerator() {
  const slider = document.getElementById('lengthSlider');
  const numInput = document.getElementById('lengthInputNumber');
  const display = document.getElementById('lengthValueDisplay');

  const chkUpper = document.getElementById('chkUpper');
  const chkLower = document.getElementById('chkLower');
  const chkNumbers = document.getElementById('chkNumbers');
  const chkSymbols = document.getElementById('chkSymbols');
  const chkAvoidAmbiguous = document.getElementById('chkAvoidAmbiguous');

  const generatedPasswordEl = document.getElementById('generatedPassword');
  const btnRegenerate = document.getElementById('btnRegenerate');
  const btnCopy = document.getElementById('btnCopyGenerated');
  const btnTestBreach = document.getElementById('btnTestGeneratedBreach');

  const genStrengthText = document.getElementById('genStrengthText');
  const genStrengthBar = document.getElementById('genStrengthBar');

  // Sync slider and number input
  const syncLength = (val) => {
    let num = parseInt(val, 10);
    if (isNaN(num)) num = 16;
    num = Math.max(8, Math.min(64, num));

    slider.value = num;
    numInput.value = num;
    display.textContent = `${num}자`;
    generate();
  };

  slider.addEventListener('input', (e) => syncLength(e.target.value));
  numInput.addEventListener('change', (e) => syncLength(e.target.value));

  [chkUpper, chkLower, chkNumbers, chkSymbols, chkAvoidAmbiguous].forEach(chk => {
    chk.addEventListener('change', () => {
      // Ensure at least one set is checked
      if (!chkUpper.checked && !chkLower.checked && !chkNumbers.checked && !chkSymbols.checked) {
        chkLower.checked = true;
        showToast('최소 한 개 이상의 문자 종류를 선택해야 합니다.', 'warning');
      }
      generate();
    });
  });

  btnRegenerate.addEventListener('click', generate);

  // Copy with clipboard API
  btnCopy.addEventListener('click', async () => {
    const pwd = generatedPasswordEl.textContent;
    if (!pwd || pwd === '생성 버튼을 누르세요') return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(pwd);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = pwd;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      showToast('📋 비밀번호가 클립보드에 안전하게 복사되었습니다!', 'success');
      btnCopy.classList.add('btn-primary');
      setTimeout(() => btnCopy.classList.remove('btn-primary'), 1000);
    } catch {
      showToast('클립보드 복사에 실패했습니다.', 'warning');
    }
  });

  // Test generated password breach & strength together
  btnTestBreach.addEventListener('click', () => {
    const pwd = generatedPasswordEl.textContent;
    if (!pwd || pwd === '생성 버튼을 누르세요') return;

    const strengthInput = document.getElementById('strengthInput');
    if (strengthInput) {
      strengthInput.value = pwd;
      strengthInput.dispatchEvent(new Event('input'));
    }
    switchTab('tab-strength');

    const btnExecute = document.getElementById('btnExecuteBreachCheck');
    if (btnExecute) {
      btnExecute.click();
    }
  });

  function generate() {
    const length = parseInt(slider.value, 10);
    const options = {
      upper: chkUpper.checked,
      lower: chkLower.checked,
      numbers: chkNumbers.checked,
      symbols: chkSymbols.checked,
      avoidAmbiguous: chkAvoidAmbiguous.checked
    };

    const newPassword = generateSecurePassword(length, options);
    generatedPasswordEl.textContent = newPassword;

    // Evaluate generator strength
    const analysis = analyzePasswordStrength(newPassword);
    genStrengthText.textContent = analysis.grade;
    genStrengthText.className = analysis.gradeClass;
    genStrengthBar.className = `mini-bar-fill ${analysis.widthClass}`;
  }

  // Initial generation
  generate();
}

/**
 * Cryptographically Secure Random Password Generation
 * Uses ONLY window.crypto.getRandomValues()
 * Uses rejection sampling to guarantee uniform distribution without modulo bias
 */
function generateSecurePassword(length, options) {
  let upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let lowerChars = 'abcdefghijklmnopqrstuvwxyz';
  let numberChars = '0123456789';
  let symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?~';

  if (options.avoidAmbiguous) {
    upperChars = upperChars.replace(/[IO]/g, '');
    lowerChars = lowerChars.replace(/[lo]/g, '');
    numberChars = numberChars.replace(/[01]/g, '');
  }

  const selectedCategories = [];
  if (options.upper && upperChars.length > 0) selectedCategories.push(upperChars);
  if (options.lower && lowerChars.length > 0) selectedCategories.push(lowerChars);
  if (options.numbers && numberChars.length > 0) selectedCategories.push(numberChars);
  if (options.symbols && symbolChars.length > 0) selectedCategories.push(symbolChars);

  if (selectedCategories.length === 0) {
    selectedCategories.push(lowerChars);
  }

  const allChars = selectedCategories.join('');
  const passwordChars = [];

  // 1. Guaranteed character inclusion: pick at least 1 character from each chosen set
  for (const cat of selectedCategories) {
    passwordChars.push(cryptoPickRandomChar(cat));
  }

  // 2. Fill the rest of the password length from allChars
  const remaining = length - passwordChars.length;
  for (let i = 0; i < remaining; i++) {
    passwordChars.push(cryptoPickRandomChar(allChars));
  }

  // 3. Cryptographically secure Fisher-Yates shuffle
  cryptoShuffleArray(passwordChars);

  return passwordChars.join('');
}

/**
 * Rejection sampling for uniform distribution without modulo bias
 */
function cryptoPickRandomChar(charset) {
  const n = charset.length;
  const maxValidByte = 256 - (256 % n);
  const buffer = new Uint8Array(1);

  while (true) {
    window.crypto.getRandomValues(buffer);
    const randByte = buffer[0];
    if (randByte < maxValidByte) {
      return charset[randByte % n];
    }
  }
}

/**
 * Fisher-Yates shuffle using CSPRNG
 */
function cryptoShuffleArray(arr) {
  const buffer = new Uint32Array(1);
  for (let i = arr.length - 1; i > 0; i--) {
    const range = i + 1;
    const maxValid = 4294967296 - (4294967296 % range);

    let randIndex;
    while (true) {
      window.crypto.getRandomValues(buffer);
      if (buffer[0] < maxValid) {
        randIndex = buffer[0] % range;
        break;
      }
    }

    const temp = arr[i];
    arr[i] = arr[randIndex];
    arr[randIndex] = temp;
  }
}

/**
 * Local SHA-1 calculation using Web Crypto API
 * Returns uppercase hex string
 */
async function calculateSHA1(message) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await window.crypto.subtle.digest('SHA-1', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hexString = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return hexString;
}

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}
