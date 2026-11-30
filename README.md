# 비밀번호 보안 도구

## 소개

비밀번호 강도 점검, 암호학적으로 안전한 비밀번호 생성, Have I Been Pwned 유출 확인을 한곳에서 제공하는 React 웹앱입니다.

## Vite 프로젝트 직접 구성 경험

`create-vite`로 React/JavaScript Vite 프로젝트를 새로 구성했습니다. 저장소의 `guide.md`, `.github`와 README 템플릿을 보호하기 위해 생성 파일만 가져와 프로젝트에 반영했습니다. GitHub Pages용 `base: './'`와 `deploy` 스크립트를 추가했으며 `.gitignore`에서 `.env`, `.env.*`를 차단하고 `.env.example`만 허용합니다.

## 나의 AI 기획·구현 과정

강도 기준을 길이(8/12/16자)와 소문자·대문자·숫자·특수문자 포함 여부로 정하고, 생성 길이(8~64자)와 문자 종류를 선택할 수 있게 했습니다. 생성 함수와 HIBP 확인 로직은 `src/security/passwordSecurity.js`에 분리했습니다.

## 보안 점검 (사이버보안과 체크포인트)

- 비밀번호 생성은 `crypto.getRandomValues()`의 rejection sampling을 사용해 선택한 문자 풀에서 편향을 줄여 뽑습니다.
- 강도 분석과 SHA-1 계산은 브라우저에서 수행합니다. 유출 확인의 실제 브라우저 요청을 확인했으며, `GET https://api.pwnedpasswords.com/range/5BAA6`처럼 해시 앞 5글자만 URL 경로에 포함되고 요청 본문은 없습니다. 나머지 해시 비교는 브라우저에서 수행합니다.
- k-익명성도 완전한 익명은 아닙니다. HIBP 서비스는 요청 IP, 시각과 5자리 접두부를 볼 수 있습니다.
- 비밀번호는 `localStorage`에 저장하거나 콘솔에 기록하지 않습니다. HIBP 연동에는 사용자가 직접 누를 때만 요청합니다.
- `npm run test`에서 생성기 옵션과 k-익명성 접두부 검증 테스트 4개가 통과했습니다.

## 실행 및 배포 링크

- Netlify 배포 URL: https://26-w12-password-sj.netlify.app/
- GitHub Pages 배포 URL: https://oska0706.github.io/26-w12-password/
- 빌드/정적 검사/테스트: `npm run build`, `npm run lint`, `npm run test` 통과

## 나만의 확장 기능

유출 조회 결과와 횟수를 명확히 표시하고, 입력 비밀번호를 언제든 숨기거나 표시하는 제어를 추가했습니다. 앱은 값을 지속 저장하지 않습니다.

## 배포 검증 기록 (2026-11-30)

- Netlify와 GitHub Pages에서 실제 화면을 열어 주요 기능을 확인했습니다.
- Netlify 기존 사이트를 GitHub 저장소의 `dev` 브랜치에 연결했습니다. 빌드 명령은 `npm run build`, 공개 폴더는 `dist`입니다.
- 로컬 빌드, 정적 검사와 기존 자동 테스트를 다시 실행해 통과했습니다.
- 두 배포에서 공개 테스트 문자열 `password`의 유출 조회가 성공했고, 생성 버튼으로 새 문자열과 강함 표시를 확인했습니다.
