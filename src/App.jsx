import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Check,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import {
  assessPassword,
  checkPasswordPwned,
  generateSecurePassword,
} from './security/passwordSecurity'
import './App.css'

const initialOptions = {
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
}

const optionLabels = [
  { key: 'uppercase', label: '대문자', sample: 'A-Z' },
  { key: 'lowercase', label: '소문자', sample: 'a-z' },
  { key: 'numbers', label: '숫자', sample: '0-9' },
  { key: 'symbols', label: '특수문자', sample: '!@#' },
]

function App() {
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [length, setLength] = useState(20)
  const [options, setOptions] = useState(initialOptions)
  const [checking, setChecking] = useState(false)
  const [breach, setBreach] = useState(null)
  const [error, setError] = useState('')

  const strength = useMemo(() => assessPassword(password), [password])
  const scorePercent = (strength.score / 7) * 100

  function updatePassword(value) {
    setPassword(value)
    setBreach(null)
    setError('')
  }

  function generatePassword() {
    try {
      updatePassword(generateSecurePassword({ length, options }))
      setVisible(true)
    } catch (generationError) {
      setError(generationError.message || '비밀번호를 생성하지 못했습니다.')
    }
  }

  async function checkBreach() {
    if (!password || checking) return
    setChecking(true)
    setBreach(null)
    setError('')
    try {
      setBreach(await checkPasswordPwned(password))
    } catch (requestError) {
      setError(requestError.message || '유출 여부를 확인하지 못했습니다.')
    } finally {
      setChecking(false)
    }
  }

  return (
    <main className="password-app">
      <header className="password-header">
        <a className="password-brand" href="#" aria-label="패스워드 체크 홈">
          <span className="brand-icon"><Fingerprint size={22} /></span>
          <span>패스워드 체크</span>
        </a>
        <span className="private-badge"><ShieldCheck size={14} /> 브라우저에서 우선 처리</span>
      </header>

      <section className="hero">
        <p className="eyebrow">PERSONAL SECURITY TOOLKIT</p>
        <h1>더 안전한 비밀번호,<br /><span>더 안심되는 계정.</span></h1>
        <p>강도를 확인하고 안전하게 생성한 뒤, 유출 여부까지 점검하세요.</p>
      </section>

      <section className="tool-grid">
        <article className="tool-card password-card">
          <div className="card-title">
            <span className="section-icon purple"><KeyRound size={18} /></span>
            <div><p className="eyebrow">PASSWORD CHECK</p><h2>비밀번호 점검</h2></div>
          </div>

          <label htmlFor="password-input" className="field-label">확인할 비밀번호</label>
          <div className="password-input-wrap">
            <input
              id="password-input"
              type={visible ? 'text' : 'password'}
              value={password}
              onChange={(event) => updatePassword(event.target.value)}
              autoComplete="new-password"
              maxLength={128}
              placeholder="비밀번호를 입력하거나 생성하세요"
            />
            <button type="button" className="visibility-button" onClick={() => setVisible((value) => !value)} aria-label={visible ? '비밀번호 숨기기' : '비밀번호 표시'}>
              {visible ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <div className="strength-row">
            <span>강도</span>
            <strong className={`strength-label strength-${strength.score}`}>{strength.label}</strong>
          </div>
          <div className="strength-meter" aria-label={`비밀번호 강도 ${strength.label}`}>
            <span style={{ width: `${scorePercent}%` }} className={`meter-fill strength-${strength.score}`} />
          </div>
          <ul className="strength-checks">
            {strength.checks.map((check) => (
              <li key={check.label} className={check.passed ? 'passed' : ''}>
                <span>{check.passed ? <Check size={13} /> : '·'}</span>{check.label}
              </li>
            ))}
          </ul>

          <div className="divider" />
          <div className="breach-heading">
            <div><p className="eyebrow">BREACH DATABASE</p><h3>유출 이력 확인</h3></div>
            <span className="hibp-mark">HIBP</span>
          </div>
          <p className="muted-copy">Have I Been Pwned의 k-익명성 API로 유출 여부를 확인합니다.</p>
          <button type="button" className="secondary-button" disabled={!password || checking} onClick={checkBreach}>
            {checking ? '안전하게 확인 중...' : '유출 여부 확인'}
          </button>

          {breach && (
            <div role="status" className={breach.pwned ? 'result-box result-danger' : 'result-box result-safe'}>
              {breach.pwned ? <AlertTriangle size={18} /> : <ShieldCheck size={18} />}
              <span>
                {breach.pwned
                  ? `유출 데이터베이스에서 ${breach.count.toLocaleString('ko-KR')}회 발견되었습니다.`
                  : '유출 데이터베이스에서 발견되지 않았습니다.'}
              </span>
            </div>
          )}
        </article>

        <article className="tool-card generator-card">
          <div className="card-title">
            <span className="section-icon green"><Sparkles size={18} /></span>
            <div><p className="eyebrow">SECURE GENERATOR</p><h2>안전한 비밀번호 생성</h2></div>
          </div>
          <p className="muted-copy">Web Crypto API의 암호학적 난수로 예측하기 어려운 문자열을 만듭니다.</p>

          <div className="length-row">
            <label htmlFor="password-length" className="field-label">길이</label>
            <output htmlFor="password-length">{length}자</output>
          </div>
          <input
            id="password-length"
            className="length-slider"
            type="range"
            min="8"
            max="64"
            value={length}
            onChange={(event) => setLength(Number(event.target.value))}
          />
          <div className="range-labels"><span>8자</span><span>64자</span></div>

          <fieldset className="option-list">
            <legend>포함할 문자</legend>
            {optionLabels.map((option) => (
              <label className="option-row" key={option.key}>
                <input
                  type="checkbox"
                  checked={options[option.key]}
                  onChange={(event) => setOptions((current) => ({
                    ...current,
                    [option.key]: event.target.checked,
                  }))}
                />
                <span>{option.label}</span>
                <small>{option.sample}</small>
              </label>
            ))}
          </fieldset>

          <button type="button" className="generate-button" onClick={generatePassword}>
            <Sparkles size={17} /> 비밀번호 생성
          </button>

          <aside className="privacy-callout">
            <ShieldCheck size={18} />
            <p><strong>비밀번호를 저장하거나 기록하지 않습니다.</strong><br />이 페이지를 닫으면 입력한 값은 사라집니다.</p>
          </aside>
        </article>
      </section>

      {error && <p className="error-message" role="alert">{error}</p>}

      <section className="privacy-panel">
        <div className="privacy-icon"><ShieldCheck size={20} /></div>
        <div>
          <h2>유출 확인 시에도 전체 비밀번호는 전송되지 않습니다</h2>
          <p>비밀번호의 SHA-1 해시 앞 5글자만 HTTPS로 요청하고, 나머지 해시 비교는 이 브라우저에서 수행합니다.</p>
          <code>https://api.pwnedpasswords.com/range/XXXXX</code>
          <p className="privacy-caveat">k-익명성은 완전한 익명이 아닙니다. 서비스는 요청 IP, 시각 및 해시 접두부를 알 수 있습니다.</p>
        </div>
      </section>

      <footer>생성·강도 분석은 기기 안에서 처리 · Have I Been Pwned 유출 정보는 k-익명성 방식으로 조회</footer>
    </main>
  )
}

export default App
