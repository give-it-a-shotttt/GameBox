# GameBox

브라우저에서 바로 하는 게임 30개를 모은 웹사이트입니다. 카드에 마우스를 올리면 플레이 장면이 보이고, 누르면 바로 시작합니다.

2D 게임 20개는 Phaser, 3D 게임 10개는 Three.js로 만들었습니다. 그림, 3D 모델, 소리는 모두 코드로 직접 만들었습니다.

## 실행

Node 22.12 이상이 필요합니다.

```bash
npm install
npm run dev
```

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run check` | 타입 검사, 규칙 테스트, 빌드, 용량 검사 |
| `npm run preview` | 빌드 결과를 4173 포트로 열기 |
| `npm run e2e` | 30개 게임을 PC와 모바일 화면에서 실제 입력으로 검사 (`preview`를 켜 둔 상태, 크롬 필요) |
| `npm run soak` | 30개 게임을 자동으로 플레이하며 프레임 속도 측정 (`preview`를 켜 둔 상태) |
| `npm run shots` | 플레이 화면으로 썸네일과 미리보기 다시 만들기 (`dev`를 켜 둔 상태) |

## 구조

```
src/core/     목록, 저장, 소리, 색, 아이콘
src/home/     홈 화면
src/shell/    게임 공통 틀(점수, 일시정지, 결과 창)
src/engine/   Phaser와 Three.js 바탕
src/games/    게임 30개. 규칙이 있는 게임은 logic.ts를 따로 둠
tests/        규칙과 퍼즐 풀이 테스트
docs/         시장 조사, 게임 기획, 화면 규칙, 진행 상태
```

문서: [시장 조사](docs/01_시장조사.md) · [게임 기획](docs/02_게임기획.md) · [화면 규칙](docs/03_화면규칙.md) · [진행 상태](docs/PROGRESS.md)

쓰인 오픈소스의 라이선스는 [licenses.txt](public/licenses.txt)에 있습니다.
