import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  assessPassword,
  checkPasswordPwned,
  generateSecurePassword,
} from './passwordSecurity.js'

test('secure generator includes every enabled character class', () => {
  const password = generateSecurePassword({
    length: 24,
    options: { uppercase: true, lowercase: true, numbers: true, symbols: true },
  })
  assert.equal(password.length, 24)
  assert.match(password, /[A-Z]/u)
  assert.match(password, /[a-z]/u)
  assert.match(password, /\d/u)
  assert.match(password, /[^a-zA-Z0-9]/u)
})

test('strength assessment reflects length and character variety', () => {
  assert.equal(assessPassword('abc').label, '약함')
  assert.equal(assessPassword('N7!mQ2@xP9#kR4$z').label, '강함')
})

test('breach lookup sends only the five-character SHA-1 prefix', async () => {
  let requestUrl = ''
  const passwordSuffix = '1E4C9B93F3F0682250B6CF8331B7EE68FD8'
  const result = await checkPasswordPwned('password', async (url) => {
    requestUrl = url
    return new Response(`${passwordSuffix}:42\r\n`, { status: 200 })
  })

  assert.equal(requestUrl, 'https://api.pwnedpasswords.com/range/5BAA6')
  assert.deepEqual(result, { pwned: true, count: 42 })
})

test('breach lookup reports zero when the suffix is absent', async () => {
  const result = await checkPasswordPwned('unique-test-value', async () =>
    new Response('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA:1\r\n', { status: 200 }),
  )
  assert.deepEqual(result, { pwned: false, count: 0 })
})
