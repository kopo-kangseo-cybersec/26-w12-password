/**
 * Privacy-First Password Security Checker
 * Pure Vanilla JavaScript (Zero External Dependencies)
 * 
 * Default / Base Language: English ('en')
 * Optional Language: Korean ('ko')
 * 
 * Security Principles:
 * 1. 암호학적 난수 생성기 사용 - only window.crypto.getRandomValues()
 * 2. ZERO network requests during password strength evaluation and generation
 * 3. k-Anonymity breach detection via SHA-1 (crypto.subtle.digest), sending ONLY the first 5 hex characters
 * 4. Local hash suffix comparison in browser (uppercase match)
 * 5. NEVER console.log or store passwords in localStorage/sessionStorage
 */

// ==========================================
// 1. i18n Translation Dictionary (EN Base, KO Option)
// ==========================================
const i18n = {
  en: {
    // Header
    brand_tagline: 'Privacy-First Password Security Suite',
    badge_privacy: 'Minimum Disclosure Principle',
    lang_toggle_btn: 'KO',
    theme_dark: 'Dark mode activated.',
    theme_light: 'Light mode activated.',
    lang_switched: 'Language switched to English.',

    // Tabs
    tab_diagnosis: 'Security Diagnosis (Strength & Breach)',
    tab_generator: 'Secure Generator',
    tab_privacy: 'Principles & Audit Guide',

    // Tab 1: Diagnosis
    diag_card_title: 'Password Security Diagnosis',
    diag_card_subtitle: 'Evaluate password strength locally and check breach history via k-anonymity in a unified view.',
    pill_local: 'Zero-Transmission Strength',
    pill_kanon: 'k-Anonymity Breach Check',
    label_password_input: 'Enter Password to Diagnose',
    placeholder_password: 'Enter password to analyze (e.g. password, Qwerty1234!)',
    btn_check_breach: 'Check Breach History (k-Anonymity)',
    label_add_padding: 'Use Add-Padding: true header (Mitigates response-size side-channel leaks)',
    suboption_note: '※ Strength evaluation runs 100% locally in browser; breach check transmits only the first 5 SHA-1 hex characters.',

    strength_col_title: '📊 Real-Time Strength Analysis',
    badge_local_eval: 'Instant Local Check',
    meter_title: 'Overall Security Strength',
    strength_waiting: 'Waiting for input',
    entropy_init: 'Estimated Entropy: 0 bits',
    crack_init: 'Brute-force Crack Time: -',

    crit_length: 'Min Length (8+ chars)',
    crit_upper: 'Uppercase (A-Z)',
    crit_lower: 'Lowercase (a-z)',
    crit_number: 'Numbers (0-9)',
    crit_special: 'Symbols (!@#$...)',
    crit_pattern: 'No Weak Patterns',
    status_included: 'Included',
    status_missing: 'Missing',
    status_safe: 'Safe',
    status_pattern_detected: 'Pattern Detected',
    chars_unit: 'chars',

    rec_title: 'Security Recommendations',
    rec_initial: 'Enter a password to receive real-time customized feedback.',
    rec_len8: 'Increase password length to at least 8 characters (12+ recommended).',
    rec_len12: 'Length of 12+ characters significantly improves brute-force resistance.',
    rec_upper: 'Add at least one uppercase letter (A-Z).',
    rec_lower: 'Add at least one lowercase letter (a-z).',
    rec_number: 'Include numbers (0-9) to enhance combination complexity.',
    rec_special: 'Add symbols (!@#$%^&*...) to substantially increase entropy.',
    rec_injection: '🛡️ Injection (XSS/SQLi) pattern neutralized: Input characters are treated strictly as literal string in memory and never executed.',
    rec_pattern_word: '⚠️ Common dictionary word detected: "{word}"',
    rec_pattern_repeat: '⚠️ Same character repeated 3+ times consecutively.',
    rec_pattern_seq: '⚠️ Sequential keyboard or numeric pattern detected: "{seq}"',
    rec_perfect: '🎉 Excellent! Length, complexity, and randomness are all optimal.',

    // Strength grades
    grade_very_weak: 'Very Weak',
    grade_weak: 'Weak',
    grade_fair: 'Fair',
    grade_strong: 'Strong',
    grade_very_strong: 'Very Strong',

    // Crack time
    crack_instant: 'Instantly (< 1ms)',
    crack_under_1s: '< 1 second',
    crack_secs: 'About {n} seconds',
    crack_mins: 'About {n} minutes',
    crack_hours: 'About {n} hours',
    crack_days: 'About {n} days',
    crack_months: 'About {n} months',
    crack_years: 'About {n} years',
    crack_centuries: 'Centuries+ (Practically uncrackable)',

    // Breach Column
    breach_col_title: '🛡️ HIBP Breach Detection & k-Anonymity',
    res_ready_title: 'Awaiting Breach Check',
    res_ready_sub: 'Enter a password and click [Check Breach History] above.',
    res_ready_desc: "When checking against HIBP's 900M+ breach DB, original passwords or full hashes are never transmitted—only the first 5 characters.",

    pipeline_title: 'Encryption & Transmission Pipeline',
    toggle_all_reveal: 'Reveal All',
    toggle_all_hide: 'Hide All',

    step1_badge: '1. Local Input',
    step1_label: 'Input Password',
    step1_scope: '🔒 In-browser memory (0% sent)',

    step2_badge: '2. Local Hash Calculation',
    step2_label: 'Web Crypto SHA-1 (40 chars)',
    step2_scope_masked: '🔒 Default masked (Verify to view)',
    step2_scope_revealed: '👁️ SHA-1 40-char hash exposed (Click to hide)',

    step3_badge: '3. Minimum Transmission (API)',
    step3_label: 'Prefix (First 5 chars sent externally)',
    step3_scope_masked: '🔒 Prefix masked (Verify to view)',
    step3_scope_revealed: '🌐 GET https://api.pwnedpasswords.com/range/{prefix}',

    step4_badge: '4. Local Suffix Matching',
    step4_label: 'Suffix (Remaining 35 chars matched locally)',
    step4_scope_masked: '🔒 Default masked (Verify to view)',
    step4_scope_revealed: '👁️ Suffix 35 chars exposed for local match (Click to hide)',

    btn_verify: 'Verify',
    btn_hide: 'Hide',

    // Result Card
    res_danger_title: 'Warning: Password Compromised in Known Data Breaches!',
    res_danger_sub: 'This password has appeared in previous public data leaks.',
    res_danger_count: 'Appeared in Have I Been Pwned database: <strong>{count}</strong> times.',
    res_danger_action: 'Recommended Action: This password is in attacker wordlists. Change it immediately and never reuse it!',
    res_danger_api: 'API Request URL:',
    res_danger_only5: '(only 5 chars transmitted)',
    toast_breach_detected: '⚠️ Breach detected: {count} exposures',

    res_safe_title: 'Safe: No Breach Records Found',
    res_safe_sub: "Not found in Have I Been Pwned's 900M+ leaked database.",
    res_safe_desc1: 'Hash prefix (',
    res_safe_desc2: ') candidates checked: 0 matches found during local in-browser comparison.',
    res_safe_note: '※ This confirms no known public breach records, but does not guarantee immunity from phishing or malware.',
    toast_breach_safe: '✅ Not found in breach database.',

    res_error_title: 'Error During Breach Query',
    res_error_sub: 'Please check your network connection and retry.',
    res_error_reason: 'Error reason:',
    res_error_note: '※ Security principle: Network errors are never falsely reported as safe.',
    toast_breach_error: 'API request error.',

    // Tab 2: Generator
    gen_card_title: 'Cryptographically Secure Password Generator',
    gen_card_subtitle: 'Generates unpredictable passwords using window.crypto.getRandomValues() CSPRNG.',
    pill_unbiased: 'Unbiased Random Sampling',
    gen_initial: 'Click Generate to create',
    btn_copy: 'Copy',
    btn_regenerate: 'Regenerate',
    gen_strength_label: 'Generated Password Strength:',
    label_pwd_length: 'Password Length:',
    length_hint: 'Recommended 16+ chars (8~64)',

    opt_upper: 'Include Uppercase (A-Z)',
    opt_lower: 'Include Lowercase (a-z)',
    opt_numbers: 'Include Numbers (0-9)',
    opt_symbols: 'Include Symbols (!@#$%^&*...)',
    opt_ambiguous: 'Exclude Ambiguous Characters (1, l, I, 0, O, o)',

    btn_test_gen_diag: 'Diagnose Generated Password (Strength & Breach)',
    test_gen_hint: 'Instantly inspects generated password for strength and known data breach existence.',

    toast_copied: '📋 Password copied to clipboard securely!',
    toast_copy_fail: 'Failed to copy password to clipboard.',
    toast_min_charset: 'At least one character category must be selected.',

    // Tab 3: Guide
    guide_card_title: 'Security Principles & Network Audit Guide',
    guide_card_subtitle: 'Cryptographic principles safeguarding your passwords and how to inspect actual network traffic.',
    pill_transparency: 'Transparency & Verifiability',

    p1_badge: 'Principle 1',
    p1_title: 'Zero-Transmission Principle for Strength & Generation',
    p1_desc: 'Password strength evaluation (length, character variety, pattern analysis) and secure random generation run 100% within your browser’s JavaScript engine. Zero HTTP packets are generated or sent to third-party trackers or servers when typing or generating passwords.',

    p2_badge: 'Principle 2',
    p2_title: 'k-Anonymity Model & The Library Analogy',
    p2_desc1: 'Have I Been Pwned(HIBP) holds over 900 million compromised password hashes. Transmitting your original password or full hash to check breach history would expose the secret to the server.',
    p2_analogy: '<strong>📚 The Library Analogy:</strong><br>Instead of giving the librarian the exact title of your book, you ask: <em>"Please give me the titles of all books starting with \'P\'."</em><br>The librarian hands you a list of hundreds of books starting with \'P\'. You search for your specific book title <strong>with your own eyes (locally in browser)</strong>.<br>The librarian never knows which book you were actually looking for.',

    p3_badge: 'Principle 3',
    p3_title: 'Web Crypto API vs Math.random()',
    p3_desc: 'Standard <code>Math.random()</code> is a pseudo-random number generator (PRNG) whose internal seed can be predicted by attackers, making it unsuitable for cryptography.<br>This app strictly uses <code>window.crypto.getRandomValues()</code> CSPRNG powered by hardware entropy, paired with unbiased rejection sampling.',

    p4_badge: 'Caution',
    p4_title: 'Intrinsic Limitations of k-Anonymity (Why It’s Not 100% Anonymous)',
    p4_desc: 'While k-anonymity protects the full password and complete hash, the following information is still visible to the external server:',
    p4_item1: '5-char Hash Prefix: Reveals which bucket out of 1,048,576 (16^5) groups the password belongs to.',
    p4_item2: 'Client IP Address & Request Time: Visible in web server access logs by virtue of TCP/IP communication.',
    p4_item3: 'Response Size Side-Channel: Defended using the Add-Padding: true header to prevent response-length analysis.',

    p5_badge: 'Hands-On Audit',
    p5_title: 'Verifying Network Requests via Browser DevTools (F12)',
    p5_step1: 'Press F12 or Ctrl + Shift + I (Mac: Cmd + Option + I) to open Developer Tools.',
    p5_step2: 'Navigate to the Network tab.',
    p5_step3: 'In the filter box, type pwnedpasswords or range.',
    p5_step4: 'Type a password and click [Check Breach History (k-Anonymity)].',
    p5_step5: 'Verify that exactly one request appears, sending only 5 hex characters:',
    p5_step6: 'Inspect Request URL, Headers, and Payload to confirm that the plaintext password and full SHA-1 hash are never transmitted.',

    footer_title: 'Cybersecurity Department Practice Project | Privacy-First Password Security Suite',

    // Modal
    modal_title: 'Security Access Verification (CAPTCHA)',
    modal_subtitle: 'Cryptographic hashes are sensitive high-privilege data. Complete human verification to prevent automated bots/scripts.',
    modal_input_label: 'Enter the 5 characters shown in the image above:',
    modal_input_ph: 'Enter verification code',
    btn_cancel: 'Cancel',
    btn_verify_submit: 'Verify & Reveal Hash',
    captcha_err_empty: 'Please enter the verification code.',
    captcha_err_mismatch: '❌ Verification code mismatch. Please try again.',
    captcha_success: '✅ Verification successful: Requested cryptographic hash revealed.'
  },

  ko: {
    // Header
    brand_tagline: '프라이버시 우선 비밀번호 보안 도구',
    badge_privacy: '최소 전송 원칙 준수',
    lang_toggle_btn: 'EN',
    theme_dark: '다크 모드로 전환되었습니다.',
    theme_light: '라이트 모드로 전환되었습니다.',
    lang_switched: '한국어로 전환되었습니다.',

    // Tabs
    tab_diagnosis: '종합 보안 진단 (강도 & 유출 확인)',
    tab_generator: '안전한 생성기',
    tab_privacy: '원리 & 검증 가이드',

    // Tab 1: Diagnosis
    diag_card_title: '비밀번호 종합 진단',
    diag_card_subtitle: '비밀번호를 입력하면 브라우저 내부에서 실시간 강도 분석과 k-익명성 기반 유출 여부를 한 화면에서 동시에 진단합니다.',
    pill_local: '무전송 강도 분석',
    pill_kanon: 'k-익명성 유출 조회',
    label_password_input: '진단할 비밀번호 입력',
    placeholder_password: '분석할 비밀번호를 입력하세요 (예: password, Qwerty1234!)',
    btn_check_breach: '유출 여부 확인하기 (k-익명성)',
    label_add_padding: 'Add-Padding: true 헤더 사용 (응답 크기 사이드채널 분석 방어)',
    suboption_note: '※ 강도 평가는 무전송으로 즉각 실행되며, 유출 조회 시에도 오직 SHA-1 앞 5자리만 전송됩니다.',

    strength_col_title: '📊 실시간 강도 분석',
    badge_local_eval: '로컬 즉각 평가',
    meter_title: '종합 보안 강도',
    strength_waiting: '입력 대기 중',
    entropy_init: '추정 엔트로피: 0 bits',
    crack_init: '무차별 대입 소요 시간: -',

    crit_length: '최소 길이 (8자 이상)',
    crit_upper: '영문 대문자 (A-Z)',
    crit_lower: '영문 소문자 (a-z)',
    crit_number: '숫자 (0-9)',
    crit_special: '특수문자 (!@#$...)',
    crit_pattern: '취약 패턴 미감지',
    status_included: '포함됨',
    status_missing: '미포함',
    status_safe: '안전',
    status_pattern_detected: '패턴 감지',
    chars_unit: '자',

    rec_title: '보안 개선 권장 사항',
    rec_initial: '비밀번호를 입력하면 맞춤형 보안 피드백이 실시간으로 표시됩니다.',
    rec_len8: '비밀번호 길이를 최소 8자(권장 12자 이상)로 늘려주세요.',
    rec_len12: '길이가 12자 이상이면 무차별 대입 공격에 훨씬 안전해집니다.',
    rec_upper: '대문자(A-Z)를 최소 1개 이상 추가하세요.',
    rec_lower: '소문자(a-z)를 최소 1개 이상 추가하세요.',
    rec_number: '숫자(0-9)를 포함하여 조합 복잡도를 높이세요.',
    rec_special: '특수문자(!@#$%^&*...)를 추가하면 엔트로피가 크게 증가합니다.',
    rec_injection: '🛡️ 주입(XSS/SQLi) 패턴 방어: 입력된 특수문자는 브라우저 메모리 상에서 안전한 순수 문자열 리터럴로만 취급되며, HTML이나 SQL 명령어로 절대 파싱·실행되지 않고 무력화됩니다.',
    rec_pattern_word: '⚠️ 흔히 알려진 취약 단어("{word}")가 포함되어 있습니다.',
    rec_pattern_repeat: '⚠️ 동일한 문자가 3회 이상 연속 반복됩니다.',
    rec_pattern_seq: '⚠️ 연속된 키보드 또는 숫자 순서("{seq}")가 포함되어 있습니다.',
    rec_perfect: '🎉 훌륭합니다! 길이와 복잡도, 무작위성이 모두 우수한 비밀번호입니다.',

    // Strength grades
    grade_very_weak: 'Very Weak (매우 취약)',
    grade_weak: 'Weak (취약)',
    grade_fair: 'Fair (보통)',
    grade_strong: 'Strong (안전)',
    grade_very_strong: 'Very Strong (매우 안전)',

    // Crack time
    crack_instant: '즉시 (1밀리초 미만)',
    crack_under_1s: '1초 미만',
    crack_secs: '약 {n}초',
    crack_mins: '약 {n}분',
    crack_hours: '약 {n}시간',
    crack_days: '약 {n}일',
    crack_months: '약 {n}개월',
    crack_years: '약 {n}년',
    crack_centuries: '수억 년 이상 (현존 슈퍼컴퓨터로 해독 불가)',

    // Breach Column
    breach_col_title: '🛡️ HIBP 유출 조회 및 k-익명성',
    res_ready_title: '유출 조회 대기 중',
    res_ready_sub: '비밀번호를 입력한 후 상단의 [유출 여부 확인하기] 버튼을 누르세요.',
    res_ready_desc: 'Have I Been Pwned(HIBP) 9억+ 개 유출 DB 대조 시, 비밀번호 원문이나 전체 해시는 전송되지 않고 오직 앞 5글자만 전송됩니다.',

    pipeline_title: '암호화 및 전송 파이프라인',
    toggle_all_reveal: '전체 확인',
    toggle_all_hide: '전체 가리기',

    step1_badge: '1. 로컬 입력',
    step1_label: '입력된 비밀번호',
    step1_scope: '🔒 브라우저 메모리 (전송 0%)',

    step2_badge: '2. 로컬 해시 계산',
    step2_label: 'Web Crypto SHA-1 (40자)',
    step2_scope_masked: '🔒 기본 마스킹 보호 중 (보안 인증 후 열람)',
    step2_scope_revealed: '👁️ 로컬 계산 SHA-1 해시 40자리 (클릭 시 마스킹)',

    step3_badge: '3. 최소 전송 (API)',
    step3_label: '접두사 (앞 5자리만 외부 전송)',
    step3_scope_masked: '🔒 접두사 마스킹 보호 중 (보안 인증 후 열람)',
    step3_scope_revealed: '🌐 GET https://api.pwnedpasswords.com/range/{prefix}',

    step4_badge: '4. 로컬 접미사 대조',
    step4_label: '접미사 (뒤 35자리 로컬 매칭)',
    step4_scope_masked: '🔒 기본 마스킹 보호 중 (보안 인증 후 열람)',
    step4_scope_revealed: '👁️ 로컬 해시 접미사 35자리 노출 중 (클릭 시 마스킹)',

    btn_verify: '확인',
    btn_hide: '가리기',

    // Result Card
    res_danger_title: '주의: 유출 이력이 확인되었습니다!',
    res_danger_sub: '과거 공공 데이터 유출 사고에서 유출된 기록이 있습니다.',
    res_danger_count: 'Have I Been Pwned 데이터베이스에 총 <strong>{count}</strong>회 노출되었습니다.',
    res_danger_action: '권장 조치: 이 비밀번호는 이미 해커들의 사전 공격 목록에 존재합니다. 절대 사용하지 마세요!',
    res_danger_api: 'API 전송 주소:',
    res_danger_only5: '(오직 앞 5글자만 전송)',
    toast_breach_detected: '⚠️ 유출 이력 감지: {count}회 노출',

    res_safe_title: '안전: 유출 이력이 발견되지 않았습니다.',
    res_safe_sub: 'Have I Been Pwned 9억+ 개 유출 DB에 등록되어 있지 않습니다.',
    res_safe_desc1: '해시 접두사(',
    res_safe_desc2: ') 그룹의 수백 개 후보군 중 일치하는 접미사가 브라우저 로컬 대조 결과 없습니다.',
    res_safe_note: '※ 과거 유출 이력이 없음을 의미하며, 신규 해킹 위험까지 완전히 보장하는 것은 아닙니다.',
    toast_breach_safe: '✅ 유출 데이터베이스에서 발견되지 않았습니다.',

    res_error_title: '조회 중 오류가 발생했습니다.',
    res_error_sub: '네트워크 연결 상태를 확인하고 다시 시도해주세요.',
    res_error_reason: '오류 원인:',
    res_error_note: '※ 보안 원칙에 따라 네트워크 장애 발생 시 임의로 \'안전\'하다고 보고하지 않습니다.',
    toast_breach_error: 'API 요청 중 오류가 발생했습니다.',

    // Tab 2: Generator
    gen_card_title: '암호학적으로 안전한 비밀번호 생성기',
    gen_card_subtitle: 'window.crypto.getRandomValues() 암호학적 난수 생성기(CSPRNG)를 사용해 예측 불가능한 비밀번호를 생성합니다.',
    pill_unbiased: '편향 없는 무작위 샘플링',
    gen_initial: '생성 버튼을 누르세요',
    btn_copy: '복사',
    btn_regenerate: '새로 생성',
    gen_strength_label: '생성된 비밀번호 강도:',
    label_pwd_length: '비밀번호 길이:',
    length_hint: '권장 16자 이상 (8~64자)',

    opt_upper: '대문자 포함 (A-Z)',
    opt_lower: '소문자 포함 (a-z)',
    opt_numbers: '숫자 포함 (0-9)',
    opt_symbols: '특수문자 포함 (!@#$%^&*...)',
    opt_ambiguous: '유사/혼동 문자 제외 (1, l, I, 0, O, o 문자 혼동 방지)',

    btn_test_gen_diag: '생성된 비밀번호 종합 진단 (강도 & 유출 검증)',
    test_gen_hint: '암호학적으로 생성된 비밀번호가 기존 데이터베이스에 존재하는지 실시간 확인합니다.',

    toast_copied: '📋 비밀번호가 클립보드에 안전하게 복사되었습니다!',
    toast_copy_fail: '클립보드 복사에 실패했습니다.',
    toast_min_charset: '최소 한 개 이상의 문자 종류를 선택해야 합니다.',

    // Tab 3: Guide
    guide_card_title: '보안 원리 및 개발자 도구 Network 탭 검증 가이드',
    guide_card_subtitle: '이 도구가 여러분의 비밀번호를 안전하게 보호하는 암호학적 원리와 직접 네트워크 패킷을 검증하는 방법입니다.',
    pill_transparency: '투명성과 검증 가능성',

    p1_badge: '원칙 1',
    p1_title: '강도 분석 및 생성 시 무전송 원칙 (Zero Transmission)',
    p1_desc: '비밀번호 강도 분석(길이, 문자 종류, 취약 패턴 탐지) 및 안전한 난수 생성은 100% 브라우저 내부 자바스크립트 엔진에서만 실행됩니다. 키보드를 누를 때마다 어떤 외부 서버나 제3자 분석기(Analytics)로도 HTTP 패킷이 발생하지 않습니다.',

    p2_badge: '원칙 2',
    p2_title: 'k-익명성(k-Anonymity)과 도서관 사서 비유',
    p2_desc1: 'Have I Been Pwned(HIBP) 데이터베이스에는 9억 건 이상의 유출된 비밀번호 해시가 보관되어 있습니다. 내 비밀번호가 유출되었는지 확인하기 위해 비밀번호 원문을 서버로 보내는 것은 도둑에게 금고 비밀번호를 물어보는 것과 같습니다.',
    p2_analogy: '<strong>📚 도서관 사서 비유:</strong><br>내가 찾고자 하는 책의 전체 제목(비밀번호)을 사서에게 말하지 않고, <em>"\'비\'로 시작하는 책 목록 전부 주세요"</em>라고 요청합니다.<br>사서로부터 \'비\'로 시작하는 수백 권의 책 목록을 건네받은 뒤, 그중에 내 책이 있는지는 <strong>내 눈으로 직접(브라우저 안에서)</strong> 확인합니다.<br>사서는 내가 어떤 책을 찾았는지 결코 알 수 없습니다.',

    p3_badge: '원칙 3',
    p3_title: 'Web Crypto API vs Math.random()',
    p3_desc: '자바스크립트 기본 함수인 <code>Math.random()</code>은 의사 난수 생성기(PRNG)로 시드(Seed) 값이 노출되면 다음 생성값을 예측할 수 있어 보안용으로 부적합합니다.<br>본 애플리케이션은 브라우저 운영체제의 하드웨어 엔트로피를 사용하는 <code>window.crypto.getRandomValues()</code> 암호학적 난수 생성기(CSPRNG)와 거부 샘플링 알고리즘만을 사용합니다.',

    p4_badge: '주의',
    p4_title: 'k-익명성이 가지는 본질적 한계 (완전한 익명이 아닌 이유)',
    p4_desc: 'k-익명성은 비밀번호 원문과 해시 전체를 완벽하게 보호하지만 다음 정보는 HIBP 서버에 전달됩니다:',
    p4_item1: '해시 앞 5자리: 약 16^5 = 1,048,576개의 그룹 중 하나에 속한다는 정보가 전달됩니다.',
    p4_item2: '접속 IP 주소 및 요청 시간: 인터넷 프로토콜 통신 특성상 서버에 남게 됩니다.',
    p4_item3: '응답 크기: Add-Padding: true 헤더를 활성화하여 응답 길이를 통한 후보군 추측 공격을 방어합니다.',

    p5_badge: '실습 검증',
    p5_title: 'F12 개발자 도구로 직접 네트워크 검증하기 (Network Audit)',
    p5_step1: '브라우저에서 F12 또는 Ctrl + Shift + I(Mac은 Cmd + Option + I)를 눌러 개발자 도구를 엽니다.',
    p5_step2: '상단 탭 중 Network (네트워크) 탭을 클릭합니다.',
    p5_step3: '필터 검색창에 pwnedpasswords 또는 range를 입력합니다.',
    p5_step4: '종합 진단 탭에서 비밀번호 password를 입력하고 [유출 여부 확인하기] 버튼을 누릅니다.',
    p5_step5: '네트워크 요청 목록에 아래와 같은 요청 1건만 발생하는 것을 확인합니다:',
    p5_step6: '요청 주소의 Request URL, Headers, Payload를 검사하여 원문 password나 전체 해시가 전혀 전송되지 않음을 직접 눈으로 확인합니다.',

    footer_title: '한국폴리텍대학 강서캠퍼스 사이버보안과 12주차 실습 프로젝트 | Privacy-First Password Security Suite',

    // Modal
    modal_title: '민감 정보 열람 보안 인증 (CAPTCHA)',
    modal_subtitle: '암호학적 해시 정보는 최고 권한의 보안 데이터입니다. 로컬 열람 전 비인가 봇 및 자동화 스크립트 방지를 위한 인증을 완료하세요.',
    modal_input_label: '위 이미지에 표시된 보안 문자(5자리)를 입력하세요:',
    modal_input_ph: '영문/숫자 입력',
    btn_cancel: '취소',
    btn_verify_submit: '인증 및 해시 확인',
    captcha_err_empty: '인증 코드를 입력해주세요.',
    captcha_err_mismatch: '❌ 인증 코드가 일치하지 않습니다. 다시 입력해주세요.',
    captcha_success: '✅ 보안 인증 성공: 요청한 암호화 정보가 표시되었습니다.'
  }
};

// Current language state (Default: 'en')
let currentLang = localStorage.getItem('pwd_lang') || 'en';

function t(key, params = {}) {
  let str = (i18n[currentLang] && i18n[currentLang][key]) || (i18n['en'] && i18n['en'][key]) || key;
  for (const [k, v] of Object.entries(params)) {
    str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
  }
  return str;
}

// Global active refresh callback for UI updates on language switch
let activeDiagnosisRefresh = null;
let activeGeneratorRefresh = null;

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('pwd_lang', lang);
  document.documentElement.lang = lang;

  // Update language toggle button label (shows the OTHER language target)
  const currentLangLabel = document.getElementById('currentLangLabel');
  if (currentLangLabel) {
    currentLangLabel.textContent = lang === 'en' ? 'KO' : 'EN';
  }

  // Update static elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const translation = t(key);
    if (translation) {
      if (translation.includes('<') && translation.includes('>')) {
        el.innerHTML = translation;
      } else {
        el.textContent = translation;
      }
    }
  });

  // Update elements with data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const translation = t(key);
    if (translation) {
      el.placeholder = translation;
    }
  });

  if (activeDiagnosisRefresh) activeDiagnosisRefresh();
  if (activeGeneratorRefresh) activeGeneratorRefresh();
}

// ==========================================
// 2. DOM Elements & State Management
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initLanguage();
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

// Language toggle initialization
function initLanguage() {
  const langToggleBtn = document.getElementById('langToggleBtn');
  setLanguage(currentLang);

  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
      const nextLang = currentLang === 'en' ? 'ko' : 'en';
      setLanguage(nextLang);
      showToast(t('lang_switched'), 'info', 1800);
    });
  }
}

// Theme Toggle (Dark / Light)
function initTheme() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('pwd_theme') || 'dark';

  document.documentElement.setAttribute('data-theme', savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('pwd_theme', next);
      showToast(t(next === 'dark' ? 'theme_dark' : 'theme_light'), 'info', 1800);
    });
  }
}

// Tab Navigation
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

function switchTab(tabId) {
  const targetBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  if (targetBtn) {
    targetBtn.click();
  }
}

// ==========================================
// 3. Tab 1: Integrated Diagnosis (Strength + Breach)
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

    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, width, height);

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

    const dotBuffer = new Uint8Array(30);
    window.crypto.getRandomValues(dotBuffer);
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.beginPath();
      ctx.arc(dotBuffer[i * 2] % width, dotBuffer[i * 2 + 1] % height, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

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

  if (btnRefreshCaptcha) btnRefreshCaptcha.addEventListener('click', generateCaptcha);
  if (btnCancelCaptcha) btnCancelCaptcha.addEventListener('click', closeCaptchaModal);

  const handleCaptchaSubmit = () => {
    const entered = (captchaInput ? captchaInput.value : '').trim().toUpperCase();
    if (!entered) {
      if (captchaError) {
        captchaError.textContent = t('captcha_err_empty');
        captchaError.classList.remove('hidden');
      }
      return;
    }

    if (entered === currentCaptchaCode) {
      const callback = pendingRevealCallback;
      closeCaptchaModal();
      if (callback) callback();
      showToast(t('captcha_success'), 'success', 2500);
    } else {
      if (captchaError) {
        captchaError.textContent = t('captcha_err_mismatch');
        captchaError.classList.remove('hidden');
      }
      generateCaptcha();
    }
  };

  if (btnSubmitCaptcha) btnSubmitCaptcha.addEventListener('click', handleCaptchaSubmit);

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
    const btnLabel = isResultPrefixVisible ? `🔒 ${t('btn_hide')}` : `👁️ ${t('btn_verify')}`;
    return `<span class="masked-code-token" id="resultPrefixToken" title="Click to verify prefix"><span id="resultPrefixSpan">${text}</span> <button type="button" class="btn-token-verify" id="btnRevealResultPrefix">${btnLabel}</button></span>`;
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
          btn.textContent = `🔒 ${t('btn_hide')}`;
        });
      } else {
        isResultPrefixVisible = false;
        span.textContent = '•••••';
        span.style.letterSpacing = '0.15em';
        btn.textContent = `👁️ ${t('btn_verify')}`;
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
      if (pipeHashScope) pipeHashScope.textContent = t('step2_scope_masked');
      if (hashToggleText) hashToggleText.textContent = t('btn_verify');
      if (hashToggleIcon) hashToggleIcon.textContent = '👁️';
      return;
    }

    if (!isHashVisible) {
      pipeHash.textContent = '•'.repeat(40);
      pipeHash.style.letterSpacing = '0.08em';
      if (pipeHashScope) pipeHashScope.textContent = t('step2_scope_masked');
      if (hashToggleText) hashToggleText.textContent = t('btn_verify');
      if (hashToggleIcon) hashToggleIcon.textContent = '👁️';
    } else {
      pipeHash.textContent = currentHash;
      pipeHash.style.letterSpacing = 'normal';
      if (pipeHashScope) pipeHashScope.textContent = t('step2_scope_revealed');
      if (hashToggleText) hashToggleText.textContent = t('btn_hide');
      if (hashToggleIcon) hashToggleIcon.textContent = '🔒';
    }
  }

  function renderPrefixDisplay() {
    if (!currentPrefix) {
      pipePrefix.textContent = '-----';
      pipePrefix.style.letterSpacing = 'normal';
      if (pipePrefixScope) pipePrefixScope.textContent = '🌐 GET .../range/{prefix}';
      if (prefixToggleText) prefixToggleText.textContent = t('btn_verify');
      if (prefixToggleIcon) prefixToggleIcon.textContent = '👁️';
      return;
    }

    if (!isPrefixVisible) {
      pipePrefix.textContent = '•••••';
      pipePrefix.style.letterSpacing = '0.2em';
      if (pipePrefixScope) pipePrefixScope.textContent = t('step3_scope_masked');
      if (prefixToggleText) prefixToggleText.textContent = t('btn_verify');
      if (prefixToggleIcon) prefixToggleIcon.textContent = '👁️';
    } else {
      pipePrefix.textContent = currentPrefix;
      pipePrefix.style.letterSpacing = 'normal';
      if (pipePrefixScope) pipePrefixScope.textContent = `🌐 GET .../range/${currentPrefix}`;
      if (prefixToggleText) prefixToggleText.textContent = t('btn_hide');
      if (prefixToggleIcon) prefixToggleIcon.textContent = '🔒';
    }
  }

  function renderSuffixDisplay() {
    if (!currentSuffix) {
      pipeSuffix.textContent = '-----------------------------------';
      pipeSuffix.style.letterSpacing = 'normal';
      if (pipeSuffixScope) pipeSuffixScope.textContent = t('step4_scope_masked');
      if (suffixToggleText) suffixToggleText.textContent = t('btn_verify');
      if (suffixToggleIcon) suffixToggleIcon.textContent = '👁️';
      return;
    }

    if (!isSuffixVisible) {
      pipeSuffix.textContent = '•'.repeat(35);
      pipeSuffix.style.letterSpacing = '0.12em';
      if (pipeSuffixScope) pipeSuffixScope.textContent = t('step4_scope_masked');
      if (suffixToggleText) suffixToggleText.textContent = t('btn_verify');
      if (suffixToggleIcon) suffixToggleIcon.textContent = '👁️';
    } else {
      pipeSuffix.textContent = currentSuffix;
      pipeSuffix.style.letterSpacing = 'normal';
      if (pipeSuffixScope) pipeSuffixScope.textContent = t('step4_scope_revealed');
      if (suffixToggleText) suffixToggleText.textContent = t('btn_hide');
      if (suffixToggleIcon) suffixToggleIcon.textContent = '🔒';
    }
  }

  function updateAllToggleState() {
    const allVisible = isHashVisible && isPrefixVisible && isSuffixVisible;
    if (allToggleText) allToggleText.textContent = allVisible ? t('toggle_all_hide') : t('toggle_all_reveal');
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
    if (resultTitle) resultTitle.textContent = t('res_ready_title');
    if (resultSubtitle) resultSubtitle.textContent = t('res_ready_sub');
    if (resultBody) {
      resultBody.innerHTML = `
        <p class="text-sm text-muted">
          ${t('res_ready_desc')}
        </p>
      `;
    }
  }

  const toggleHashMask = () => {
    if (!currentHash) {
      showToast(t('placeholder_password'), 'info');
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
      showToast(t('placeholder_password'), 'info');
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
      showToast(t('placeholder_password'), 'info');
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
      showToast(t('placeholder_password'), 'info');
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
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      toggleBtn.querySelector('.eye-show').classList.toggle('hidden', isPassword);
      toggleBtn.querySelector('.eye-hide').classList.toggle('hidden', !isPassword);
    });
  }

  // Active refresh callback on language change
  activeDiagnosisRefresh = () => {
    const pwd = input ? input.value : '';
    if (pwd) {
      const analysis = analyzePasswordStrength(pwd);
      updateStrengthUI(analysis, strengthBar, strengthText, entropyScore, crackTimeEstimate, recommendationList);
    } else {
      if (strengthText) strengthText.textContent = t('strength_waiting');
      if (entropyScore) entropyScore.textContent = t('entropy_init');
      if (crackTimeEstimate) crackTimeEstimate.textContent = t('crack_init');
    }
    renderAllPipelineDisplays();
    if (!pwd) resetBreachResultCard();
  };

  // Evaluate on input and update pipeline
  if (input) {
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
  }

  // Execute breach check
  if (btnExecute) {
    btnExecute.addEventListener('click', async () => {
      const pwd = input.value;
      if (!pwd) {
        showToast(t('placeholder_password'), 'warning');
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
        ...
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
          throw new Error(`HIBP API Error: HTTP ${response.status}`);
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
          resultTitle.textContent = t('res_danger_title');
          resultSubtitle.textContent = t('res_danger_sub');
          resultBody.innerHTML = `
            <p>${t('res_danger_count', { count: breachCount.toLocaleString() })}</p>
            <p style="margin-top: 8px;"><strong>${t('res_danger_action')}</strong></p>
            <div style="margin-top: 10px; font-size: 0.82rem; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <span>${t('res_danger_api')} <code>https://api.pwnedpasswords.com/range/</code></span>
              ${buildResultPrefixTokenHtml()}
              <span>${t('res_danger_only5')}</span>
            </div>
          `;
          attachResultPrefixToggle();
          showToast(t('toast_breach_detected', { count: breachCount.toLocaleString() }), 'warning', 4000);
        } else {
          resultCard.className = 'result-card safe';
          resultIcon.innerHTML = '🛡️';
          resultTitle.textContent = t('res_safe_title');
          resultSubtitle.textContent = t('res_safe_sub');
          resultBody.innerHTML = `
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 8px;">
              <span>${t('res_safe_desc1')}</span>
              ${buildResultPrefixTokenHtml()}
              <span>${t('res_safe_desc2')}</span>
            </div>
            <p style="margin-top: 8px; font-size: 0.85rem; color: var(--text-muted);">
              ${t('res_safe_note')}
            </p>
          `;
          attachResultPrefixToggle();
          showToast(t('toast_breach_safe'), 'success', 3000);
        }
      } catch (err) {
        resultCard.className = 'result-card error';
        resultIcon.innerHTML = '❌';
        resultTitle.textContent = t('res_error_title');
        resultSubtitle.textContent = t('res_error_sub');
        resultBody.innerHTML = `
          <p>${t('res_error_reason')} ${escapeHtml(err.message)}</p>
          <p style="margin-top: 8px; font-size: 0.85rem; color: var(--text-muted);">
            ${t('res_error_note')}
          </p>
        `;
        showToast(t('toast_breach_error'), 'warning');
      } finally {
        btnExecute.disabled = false;
        btnExecute.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          ${t('btn_check_breach')}
        `;
      }
    });
  }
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
      grade: t('strength_waiting'),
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
      recommendations: [t('rec_initial')]
    };
  }

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const lowerPwd = password.toLowerCase();
  const commonWeakPatterns = [
    'password', '123456', '12345678', 'qwerty', 'admin', 'welcome', 'login', 'abc123',
    'pass123', 'qwer', 'asdf', 'zxcv', 'iloveyou', 'sunshine', 'princess', 'football'
  ];

  let patternDetected = false;
  let patternWarningKey = '';
  let patternParam = '';

  for (const pat of commonWeakPatterns) {
    if (lowerPwd.includes(pat)) {
      patternDetected = true;
      patternWarningKey = 'rec_pattern_word';
      patternParam = pat;
      break;
    }
  }

  if (!patternDetected && /(.)\1{2,}/.test(password)) {
    patternDetected = true;
    patternWarningKey = 'rec_pattern_repeat';
  }

  if (!patternDetected) {
    const sequences = ['0123456789', '9876543210', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    for (const seq of sequences) {
      for (let i = 0; i <= seq.length - 4; i++) {
        const sub = seq.substring(i, i + 4);
        if (lowerPwd.includes(sub)) {
          patternDetected = true;
          patternWarningKey = 'rec_pattern_seq';
          patternParam = sub;
          break;
        }
      }
      if (patternDetected) break;
    }
  }

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSpecial) poolSize += 33;
  if (poolSize === 0) poolSize = 1;

  const entropy = Math.round(len * Math.log2(poolSize));
  let score = 0;

  if (len >= 8) score += 20;
  if (len >= 12) score += 20;
  if (len >= 16) score += 15;

  const charVarieties = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
  score += charVarieties * 10;

  if (patternDetected) {
    score = Math.max(10, score - 30);
  }

  if (len < 6) {
    score = Math.min(score, 15);
  }

  let grade = t('grade_very_weak');
  let gradeClass = 'grade-very-weak';
  let widthClass = 'width-20';

  if (score >= 85 && len >= 12 && !patternDetected) {
    grade = t('grade_very_strong');
    gradeClass = 'grade-very-strong';
    widthClass = 'width-100';
  } else if (score >= 65 && len >= 10) {
    grade = t('grade_strong');
    gradeClass = 'grade-strong';
    widthClass = 'width-80';
  } else if (score >= 45 && len >= 8) {
    grade = t('grade_fair');
    gradeClass = 'grade-fair';
    widthClass = 'width-60';
  } else if (score >= 25) {
    grade = t('grade_weak');
    gradeClass = 'grade-weak';
    widthClass = 'width-40';
  }

  const combinations = Math.pow(poolSize, len);
  const seconds = combinations / (1e10);
  const crackTime = formatCrackTime(seconds);

  const recommendations = [];

  // XSS & SQL Injection defense notice
  const hasInjectionPayload = /(?:<script|SELECT\s+|UNION\s+|DROP\s+TABLE|--|\bOR\s+['"]?1['"]?\s*=\s*['"]?1|javascript:|onerror=|onload=|<svg|<img)/i.test(password);
  if (hasInjectionPayload) {
    recommendations.push(t('rec_injection'));
  }

  if (len < 8) {
    recommendations.push(t('rec_len8'));
  } else if (len < 12) {
    recommendations.push(t('rec_len12'));
  }

  if (!hasUpper) recommendations.push(t('rec_upper'));
  if (!hasLower) recommendations.push(t('rec_lower'));
  if (!hasNumber) recommendations.push(t('rec_number'));
  if (!hasSpecial) recommendations.push(t('rec_special'));

  if (patternDetected) {
    if (patternWarningKey === 'rec_pattern_word') {
      recommendations.push(t('rec_pattern_word', { word: patternParam }));
    } else if (patternWarningKey === 'rec_pattern_seq') {
      recommendations.push(t('rec_pattern_seq', { seq: patternParam }));
    } else {
      recommendations.push(t('rec_pattern_repeat'));
    }
  }

  if (recommendations.length === 0) {
    recommendations.push(t('rec_perfect'));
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
  if (seconds < 0.001) return t('crack_instant');
  if (seconds < 1) return t('crack_under_1s');
  if (seconds < 60) return t('crack_secs', { n: Math.round(seconds) });
  if (seconds < 3600) return t('crack_mins', { n: Math.round(seconds / 60) });
  if (seconds < 86400) return t('crack_hours', { n: Math.round(seconds / 3600) });
  if (seconds < 2592000) return t('crack_days', { n: Math.round(seconds / 86400) });
  if (seconds < 31536000) return t('crack_months', { n: Math.round(seconds / 2592000) });
  if (seconds < 3153600000) return t('crack_years', { n: Math.round(seconds / 31536000) });
  return t('crack_centuries');
}

function updateStrengthUI(analysis, bar, text, entropyEl, crackEl, recList) {
  text.textContent = analysis.grade;
  text.className = `strength-grade ${analysis.gradeClass}`;

  bar.className = `meter-bar-fill ${analysis.widthClass}`;

  entropyEl.textContent = `${t('entropy_init').split(':')[0]}: ${analysis.entropy} bits`;
  crackEl.textContent = `${t('crack_init').split(':')[0]}: ${analysis.crackTime}`;

  updateCriteriaItem('crit-length', analysis.lengthMet, `${document.getElementById('strengthInput').value.length} ${t('chars_unit')}`);
  updateCriteriaItem('crit-upper', analysis.hasUpper, analysis.hasUpper ? t('status_included') : t('status_missing'));
  updateCriteriaItem('crit-lower', analysis.hasLower, analysis.hasLower ? t('status_included') : t('status_missing'));
  updateCriteriaItem('crit-number', analysis.hasNumber, analysis.hasNumber ? t('status_included') : t('status_missing'));
  updateCriteriaItem('crit-special', analysis.hasSpecial, analysis.hasSpecial ? t('status_included') : t('status_missing'));
  updateCriteriaItem('crit-pattern', analysis.patternClean, analysis.patternClean ? t('status_safe') : t('status_pattern_detected'));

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
// 4. Tab 2: Secure Password Generator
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

  const syncLength = (val) => {
    let num = parseInt(val, 10);
    if (isNaN(num)) num = 16;
    num = Math.max(8, Math.min(64, num));

    slider.value = num;
    numInput.value = num;
    display.textContent = `${num} ${t('chars_unit')}`;
    generate();
  };

  if (slider) slider.addEventListener('input', (e) => syncLength(e.target.value));
  if (numInput) numInput.addEventListener('change', (e) => syncLength(e.target.value));

  [chkUpper, chkLower, chkNumbers, chkSymbols, chkAvoidAmbiguous].forEach(chk => {
    if (chk) {
      chk.addEventListener('change', () => {
        if (!chkUpper.checked && !chkLower.checked && !chkNumbers.checked && !chkSymbols.checked) {
          chkLower.checked = true;
          showToast(t('toast_min_charset'), 'warning');
        }
        generate();
      });
    }
  });

  if (btnRegenerate) btnRegenerate.addEventListener('click', generate);

  if (btnCopy) {
    btnCopy.addEventListener('click', async () => {
      const pwd = generatedPasswordEl.textContent;
      if (!pwd || pwd === t('gen_initial')) return;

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

        showToast(t('toast_copied'), 'success');
        btnCopy.classList.add('btn-primary');
        setTimeout(() => btnCopy.classList.remove('btn-primary'), 1000);
      } catch {
        showToast(t('toast_copy_fail'), 'warning');
      }
    });
  }

  if (btnTestBreach) {
    btnTestBreach.addEventListener('click', () => {
      const pwd = generatedPasswordEl.textContent;
      if (!pwd || pwd === t('gen_initial')) return;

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
  }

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

    const analysis = analyzePasswordStrength(newPassword);
    genStrengthText.textContent = analysis.grade;
    genStrengthText.className = analysis.gradeClass;
    genStrengthBar.className = `mini-bar-fill ${analysis.widthClass}`;
  }

  activeGeneratorRefresh = () => {
    if (slider) display.textContent = `${slider.value} ${t('chars_unit')}`;
    const pwd = generatedPasswordEl ? generatedPasswordEl.textContent : '';
    if (pwd && pwd !== t('gen_initial')) {
      const analysis = analyzePasswordStrength(pwd);
      genStrengthText.textContent = analysis.grade;
    }
  };

  generate();
}

/**
 * Cryptographically Secure Random Password Generation
 * Uses ONLY window.crypto.getRandomValues()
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

  for (const cat of selectedCategories) {
    passwordChars.push(cryptoPickRandomChar(cat));
  }

  const remaining = length - passwordChars.length;
  for (let i = 0; i < remaining; i++) {
    passwordChars.push(cryptoPickRandomChar(allChars));
  }

  cryptoShuffleArray(passwordChars);
  return passwordChars.join('');
}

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
