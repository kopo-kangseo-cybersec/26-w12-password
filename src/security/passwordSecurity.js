const CHARACTER_POOLS = {
  uppercase: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
  lowercase: 'abcdefghijkmnopqrstuvwxyz',
  numbers: '23456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
}

function secureRandomInteger(maxExclusive) {
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > 256) {
    throw new Error('난수 범위를 사용할 수 없습니다.')
  }
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('안전한 난수 생성 API를 사용할 수 없습니다.')
  }

  const limit = Math.floor(256 / maxExclusive) * maxExclusive
  const bytes = new Uint8Array(1)
  do {
    globalThis.crypto.getRandomValues(bytes)
  } while (bytes[0] >= limit)
  return bytes[0] % maxExclusive
}

export function generateSecurePassword({ length, options }) {
  if (!Number.isInteger(length) || length < 8 || length > 64) {
    throw new Error('비밀번호 길이는 8~64자여야 합니다.')
  }

  const enabledPools = Object.entries(options)
    .filter(([name, enabled]) => enabled && CHARACTER_POOLS[name])
    .map(([name]) => CHARACTER_POOLS[name])
  if (enabledPools.length === 0) {
    throw new Error('문자 종류를 하나 이상 선택하세요.')
  }
  if (length < enabledPools.length) {
    throw new Error('선택한 문자 종류보다 길이를 더 길게 설정하세요.')
  }

  const allCharacters = enabledPools.join('')
  const passwordCharacters = enabledPools.map(
    (pool) => pool[secureRandomInteger(pool.length)],
  )

  while (passwordCharacters.length < length) {
    passwordCharacters.push(allCharacters[secureRandomInteger(allCharacters.length)])
  }

  for (let index = passwordCharacters.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomInteger(index + 1)
    ;[passwordCharacters[index], passwordCharacters[swapIndex]] = [
      passwordCharacters[swapIndex],
      passwordCharacters[index],
    ]
  }

  return passwordCharacters.join('')
}

export function assessPassword(password) {
  if (!password) return { score: 0, label: '입력 대기', checks: [] }

  const checks = [
    { label: '8자 이상', passed: password.length >= 8 },
    { label: '12자 이상', passed: password.length >= 12 },
    { label: '16자 이상', passed: password.length >= 16 },
    { label: '소문자', passed: /[a-z]/u.test(password) },
    { label: '대문자', passed: /[A-Z]/u.test(password) },
    { label: '숫자', passed: /\d/u.test(password) },
    { label: '특수문자', passed: /[^a-zA-Z0-9]/u.test(password) },
  ]
  const score = checks.filter((check) => check.passed).length
  const label =
    score <= 2 ? '약함' : score <= 4 ? '보통' : score <= 5 ? '양호' : '강함'
  return { score, label, checks }
}

export async function checkPasswordPwned(password, fetcher = fetch) {
  if (!password) throw new Error('유출 여부를 확인할 비밀번호를 입력하세요.')
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API를 사용할 수 없습니다. HTTPS에서 다시 시도하세요.')
  }

  const digest = await globalThis.crypto.subtle.digest(
    'SHA-1',
    new TextEncoder().encode(password),
  )
  const hash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('').toUpperCase()
  const prefix = hash.slice(0, 5)
  const suffix = hash.slice(5)
  const response = await fetcher(`https://api.pwnedpasswords.com/range/${prefix}`)

  if (!response.ok) {
    throw new Error(`유출 확인 API 응답 오류 (HTTP ${response.status})`)
  }

  const entries = (await response.text()).split(/\r?\n/u)
  for (const entry of entries) {
    const [candidate, countText] = entry.trim().split(':')
    if (candidate?.toUpperCase() === suffix) {
      const count = Number.parseInt(countText, 10)
      if (Number.isSafeInteger(count) && count >= 0) return { pwned: count > 0, count }
    }
  }
  return { pwned: false, count: 0 }
}
