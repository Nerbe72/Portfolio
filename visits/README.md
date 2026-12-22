# 포트폴리오 방문 요약

기본값은 비활성입니다. 개발 서버에서는 기록하지 않습니다. 운영 빌드 시 VITE_VISIT_ENDPOINT를 설정해야 합니다.

## 집계 기준

- 최초 수신 시각을 한국 시간으로 표시합니다. 여러 탭에서 화면이 보였던 시간의 합집합을 집계합니다. 화면을 켜 놓은 시간도 포함됩니다.
- 프로젝트 상세 페이지가 표시될 때 1회로 셉니다. 새로고침과 뒤로 가기는 같은 방문 안에서 추가 집계하지 않습니다. 백그라운드 탭을 열어 놓고 한 번도 보지 않으면 제외합니다.
- 마지막 보고 이후 30분이 지나면 다음 분 단위 작업이 요약을 보냅니다. 실패한 작업은 5분 후 재시도합니다. 외부 서비스 수신 직후 작업이 중단되면 중복 알림이 올 수 있습니다.
- 같은 브라우저 탭 간 공유를 위해 임시 UUID와 최근 표시 구간을 localStorage에 저장하고 다음 방문 시작 시 교체합니다. 저장소를 쓸 수 없으면 탭 단위로 기록됩니다.
- 방문 시각, 체류 시간, 열람 횟수 외에 서버는 중복 방지와 발송에 필요한 임시 번호, 갱신 시각, 순번, 처리 상태를 저장합니다. 요청 IP, 기기, 유입 경로는 집계 DB에 저장하지 않습니다. 호스팅 제공자의 네트워크 로그는 별도입니다.
- 30초마다 갱신하고 탭이 숨겨지면 마지막 갱신을 시도합니다. 강제 종료나 네트워크 문제로 누락될 수 있습니다. 공개 수집 주소의 통계는 조작될 수 있으므로 중요한 판단 기준으로 쓰지 마세요.

## 운영 연결

Cloudflare Workers와 D1을 사용합니다. 아래는 배포를 결정한 뒤 프로젝트 루트에서 실행할 명령입니다. 실제 설정 파일과 비밀값은 저장소에 넣지 않습니다.

1. `Copy-Item visits/wrangler.example.toml visits/wrangler.toml`
2. `npx wrangler login` 후 `npx wrangler d1 create portfolio-visits`를 실행하고 생성된 ID와 실제 사이트 origin을 visits/wrangler.toml에 지정합니다.
3. `npx wrangler d1 execute portfolio-visits --remote --file visits/schema.sql --config visits/wrangler.toml`
4. `npx wrangler deploy --config visits/wrangler.toml`
5. PowerShell에서 `.\visits\connect-discord.ps1`을 실행합니다. Discord Developer Portal의 개인 앱에서 발급한 Bot 토큰을 숨김 입력창에 붙여넣고 BOT 서버에 초대합니다. 앱 소유자에게만 DM이 전송됩니다. 토큰은 Cloudflare 비밀값으로만 저장합니다.
6. .env.production.local에 `VITE_VISIT_ENDPOINT=https://<배포한 Worker 호스트>/visit`을 지정한 뒤 운영 사이트를 새로 빌드하고 게시합니다.

D1 콘솔에서 `SELECT * FROM visit_log;` 또는 `SELECT * FROM project_totals;`로 내역과 누적치를 확인합니다. 기록은 직접 삭제할 때까지 유지됩니다. 외부 알림 없이 로컬에서 검증하려면 Node 24에서 `node --test visits/visit.test.mjs`를 실행합니다.
