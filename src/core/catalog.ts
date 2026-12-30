import type { Category, GameMeta } from './types';

export const CATEGORIES: { id: Category | 'all' | '3D' | '도트'; label: string }[] = [
  { id: 'all', label: '전체' }, { id: 'puzzle', label: '퍼즐' }, { id: 'arcade', label: '아케이드' },
  { id: 'action', label: '액션' }, { id: 'drive', label: '달리기 · 운전' }, { id: 'manage', label: '경영' }, { id: '3D', label: '3D' }, { id: '도트', label: '도트' },
];
export const CATEGORY_LABEL: Record<Category, string> = { puzzle: '퍼즐', arcade: '아케이드', action: '액션', manage: '경영', drive: '달리기 · 운전' };

/** 홈에 보이는 순서대로. slug는 src/games/<slug>/ 폴더 이름과 같다. */
export const GAMES: GameMeta[] = [
  { slug: 'soul-hunter', title: '혼불 사냥꾼', tagline: '거인의 팔과 뿔을 하나씩 부수는 열 번의 결투', category: 'action', engine: '2D', bg: ['#0d2438', '#17404c'], gesture: 'tap', how: '기술과 노릴 곳을 고르고, 고리가 겹치는 순간 누르면 세게 때리고 완벽하게 막아요', keys: '← → 고르기 · Space 결정, 타이밍 · Shift 뒤로', isNew: true, pixel: true },
  { slug: 'flame-hoops', title: '불꽃 농구부', tagline: '다섯 학교를 꺾고 전국으로 가는 3대3 농구', category: 'action', engine: '2D', bg: ['#6a3a20', '#e8a050'], gesture: 'keys', how: '공을 가지면 패스하고 슛하고, 골대로 달려들면 덩크해요. 막을 때는 뺏고 뛰어요', keys: 'WASD · 방향키 이동 · Space 슛, 점프 · Shift 패스, 뺏기', isNew: true, pixel: true },
  { slug: 'scrap-squad', title: '고철 돌격대', tagline: '총을 쏘며 달려 고철 군단을 무너뜨려요', category: 'action', engine: '2D', bg: ['#7ab0d8', '#d8b080'], gesture: 'keys', how: '달리면서 쏘고 뛰고 폭탄을 던져요. 붙잡힌 정비공을 구하면 무기를 줘요', keys: '← → 이동 · ↑ 위로 겨누기 · ↓ 앉기 · Space 점프 · J 쏘기 · K 폭탄', isNew: true, pixel: true, map: { Space: 'action3', KeyJ: 'action', KeyK: 'action2', KeyL: 'action3' } },
  { slug: 'penguin-bombers', title: '펭귄 폭탄단', tagline: '폭탄을 놓고 차서 한 화면을 싹 비워요', category: 'arcade', engine: '2D', bg: ['#6ab0e8', '#e0f0ff'], gesture: 'keys', how: '폭탄을 놓고, 차고, 던져서 모든 적을 날려요. 폭탄은 이어서 터질수록 점수가 커져요', keys: '← → 이동 · ↑ 점프 · Space 폭탄 · Shift 차기, 던지기', isNew: true, pixel: true },
  { slug: 'tiny-rush', title: '작아질수록 빨라', tagline: '속도를 내면 생쥐만큼 작아지는 장난감 자동차', category: 'drive', engine: '3D', bg: ['#fbd3b0', '#fff4f2'], gesture: 'hold', how: '누르면 빨라지며 작아지고, 떼면 느려지며 커져요. 관문에 맞는 크기로 지나가요', keys: '← → 이동 · Space 가속' },
  { slug: 'sound-brawl', title: '만화 속 쾅', tagline: '때리면 튀어나온 글자를 주워 던져요', category: 'action', engine: '2D', bg: ['#fff8e6', '#ffc53d'], gesture: 'keys', how: '때리면 글자가 떨어져요. 주워서 던지고, 같은 글자를 모아 키워요', keys: '← → 이동 · ↑ 점프 · Space 때리기 · Shift 내려찍기' },
  { slug: 'magnet-rush', title: '자석 질주', tagline: '엔진 없이 극을 바꿔 끌리고 밀려 달려요', category: 'drive', engine: '3D', bg: ['#161e38', '#2a2340'], gesture: 'tap', how: '고리와 다른 색이면 끌려가요. 지나는 순간 눌러 색을 바꾸면 밀려나며 빨라져요', keys: 'Space 극 바꾸기' },
  { slug: 'scatter-bot', title: '산산조각 로봇', tagline: '팔다리를 던지고 불러들여 적을 꿰뚫어요', category: 'action', engine: '3D', bg: ['#2b4aa0', '#161e38'], gesture: 'move', how: '몸을 던지고, 적을 사이에 둔 채 불러들여요. 떨어진 조각이 곧 체력이에요', keys: 'WASD 이동 · Space 던지기 · Shift 불러들이기' },
  { slug: 'melt-dash', title: '녹기 전에', tagline: '그늘로만 달리는 아이스크림 트럭', category: 'drive', engine: '3D', bg: ['#fff1d6', '#aac3ff'], gesture: 'move', how: '햇볕에서는 녹고 그늘에서는 굳어요. 그늘을 따라 손님에게 가요', keys: 'WASD · 방향키 운전' },
  { slug: 'own-fire', title: '자업자득', tagline: '용이 되어 뿜은 불을 사람이 되어 피해요', category: 'action', engine: '2D', pixel: true, bg: ['#7fd69a', '#bfe3cb'], gesture: 'move', how: '용일 때는 허수아비를 태우고, 양치기일 때는 그 불을 피하며 보석을 주워요', keys: 'WASD · 방향키 이동' },
  { slug: 'rewind-road', title: '되감기 고속도로', tagline: '나만 앞으로, 세상은 거꾸로 흘러가요', category: 'drive', engine: '3D', bg: ['#2a2340', '#ff9a3d'], gesture: 'move', how: '파편이 모이는 자리에 차가 나타나요. 미리 읽고 피해요', keys: '← → 이동 · Space 시간 풀기' },
  { slug: 'copy-hero', title: '복붙 용사', tagline: '적의 공격을 복사해서 붙여넣어요', category: 'action', engine: '2D', pixel: true, bg: ['#2a9bc8', '#94cde4'], gesture: 'move', how: '무기가 없어요. 가까운 것을 복사하고 적에게 붙여넣어요', keys: 'WASD 이동 · Shift 복사 · Space 붙여넣기' },
  { slug: 'blanket-hills', title: '이불 산맥', tagline: '차가 아니라 땅을 움직여 달려요', category: 'drive', engine: '3D', bg: ['#cbdaff', '#f3edfb'], gesture: 'drag', how: '이불 밑의 손이 언덕을 만들어요. 차 뒤에 언덕을 대고 파도처럼 밀어요', unit: '단계' },
  { slug: 'tilt-duel', title: '기우뚱 대결', tagline: '맞을수록 무거워지고 판이 기울어요', category: 'action', engine: '2D', pixel: true, bg: ['#aac3ff', '#ffe7d6'], gesture: 'keys', how: '때려서 상대를 무겁게 만들고, 기운 판 아래로 떨어뜨려요', keys: '← → 이동 · ↑ 점프 · Space 때리기 · Shift 내려찍기', unit: '승' },
  { slug: 'star-merge', title: '별 뭉치기', tagline: '같은 별끼리 부딪혀 더 큰 별을 만들어요', category: 'puzzle', engine: '2D', bg: ['#cbdaff', '#f2f6ff'], gesture: 'drag', how: '좌우로 움직여 놓을 곳을 정하고, 손을 떼면 별이 떨어져요', keys: '← → 이동 · Space 놓기' },
  { slug: 'sky-tower', title: '하늘 탑', tagline: '딱 맞춰 쌓을수록 탑이 높아져요', category: 'arcade', engine: '3D', bg: ['#aac3ff', '#f6f2fe'], gesture: 'tap', how: '움직이는 층이 아래와 겹칠 때 눌러서 쌓아요', keys: 'Space 쌓기', unit: '층' },
  { slug: 'block-garden', title: '블록 정원', tagline: '줄을 가득 채우면 꽃이 피어요', category: 'puzzle', engine: '2D', bg: ['#e8f5ec', '#bfe3cb'], gesture: 'drag', how: '블록을 끌어다 놓아 가로나 세로 한 줄을 채워요' },
  { slug: 'moon-survivor', title: '달빛 생존자', tagline: '밤이 끝날 때까지 몰려오는 그림자를 버텨요', category: 'action', engine: '2D', bg: ['#1d3575', '#2a2340'], gesture: 'move', how: '움직이기만 하면 돼요. 공격은 저절로 나가요', keys: 'WASD · 방향키 이동' },
  { slug: 'toy-circuit', title: '장난감 서킷', tagline: '책상 위 트랙을 세 바퀴 달려요', category: 'drive', engine: '3D', bg: ['#aac3ff', '#bfe3cb'], gesture: 'keys', how: '속도는 저절로 붙어요. 좌우로 돌리고 드리프트로 가속해요', keys: '← → 방향 · Space 드리프트' },
  { slug: 'jewel-trio', title: '보석 세 알', tagline: '세 알을 나란히 모아 연쇄를 터뜨려요', category: 'puzzle', engine: '2D', bg: ['#f3edfb', '#c5aefa'], gesture: 'swipe', how: '이웃한 보석과 자리를 바꿔 같은 색 세 알을 모아요' },
  { slug: 'hungry-hole', title: '먹보 구멍', tagline: '작은 것부터 삼켜서 도시를 통째로 먹어요', category: 'arcade', engine: '3D', bg: ['#bfe3cb', '#e8f5ec'], gesture: 'move', how: '구멍을 움직여 나보다 작은 물건을 삼켜요', keys: 'WASD · 방향키 이동' },
  { slug: 'cloud-bunny', title: '구름 토끼', tagline: '구름을 밟고 달까지 뛰어올라요', category: 'arcade', engine: '2D', bg: ['#aac3ff', '#fff4f2'], gesture: 'move', how: '좌우로 움직여 구름을 밟아요. 점프는 저절로 해요', keys: '← → 이동', unit: 'm' },
  { slug: 'brick-wave', title: '벽돌 파도', tagline: '공을 튕겨 내려오는 벽돌을 부숴요', category: 'arcade', engine: '2D', bg: ['#1d3575', '#466ed0'], gesture: 'drag', how: '받침을 좌우로 움직여 공을 받아 쳐요', keys: '← → 이동' },
  { slug: 'roof-runner', title: '지붕 달리기', tagline: '지붕 위 세 갈래 길을 쉬지 않고 달려요', category: 'drive', engine: '3D', bg: ['#ffbcac', '#fff4f2'], gesture: 'swipe', how: '밀어서 길을 바꾸고, 위로 점프, 아래로 미끄러져요', keys: '← → 이동 · ↑ 점프 · ↓ 숙이기', unit: 'm' },
  { slug: 'paint-sort', title: '물감 정리', tagline: '섞인 물감을 같은 색끼리 모아요', category: 'puzzle', engine: '2D', bg: ['#fff4f2', '#ffbcac'], gesture: 'tap', how: '병을 누르고, 부을 병을 눌러요. 같은 색 위에만 부을 수 있어요', unit: '단계' },
  { slug: 'spin-target', title: '회전 과녁', tagline: '도는 통나무에 빈틈을 찾아 꽂아요', category: 'arcade', engine: '2D', bg: ['#fff1e5', '#fbd3b0'], gesture: 'tap', how: '화면을 눌러 화살을 던져요. 다른 화살에 닿으면 끝나요', keys: 'Space 던지기' },
  { slug: 'duck-crossing', title: '건너라 오리', tagline: '차와 강을 피해 한 칸씩 건너요', category: 'arcade', engine: '3D', bg: ['#bfe3cb', '#aac3ff'], gesture: 'swipe', how: '누르면 앞으로, 밀면 그 방향으로 한 칸 가요', keys: '방향키 이동', unit: '칸' },
  { slug: 'double-tile', title: '두 배 타일', tagline: '같은 숫자를 합쳐 두 배로 키워요', category: 'puzzle', engine: '2D', bg: ['#fff8e6', '#f0d080'], gesture: 'swipe', how: '상하좌우로 밀면 모든 타일이 움직이고 같은 숫자가 합쳐져요', keys: '방향키 이동' },
  { slug: 'veggie-slash', title: '싹둑 채소', tagline: '날아오르는 채소를 한 번에 썰어요', category: 'arcade', engine: '2D', bg: ['#e8f5ec', '#fff8e6'], gesture: 'swipe', how: '채소를 가로질러 그어요. 고추는 베면 안 돼요' },
  { slug: 'mini-golf', title: '꼬마 골프', tagline: '벽에 튕겨 한 번에 넣어 봐요', category: 'arcade', engine: '3D', bg: ['#aac3ff', '#7fd69a'], gesture: 'aim', how: '뒤로 당겼다 놓으면 반대쪽으로 공이 굴러가요' },
  { slug: 'mushroom-guard', title: '버섯 방어선', tagline: '버섯을 심어 몰려오는 벌레를 막아요', category: 'action', engine: '2D', bg: ['#bfe3cb', '#7fd69a'], gesture: 'tap', how: '아래에서 버섯을 고르고 빈 땅을 눌러 심어요' },
  { slug: 'cloud-bakery', title: '구름 빵집', tagline: '빵 하나로 시작해 하늘 빵집을 키워요', category: 'manage', engine: '2D', bg: ['#fff1e5', '#ffbcac'], gesture: 'tap', how: '반죽을 눌러 빵을 굽고, 번 돈으로 가게를 키워요', unit: '원' },
  { slug: 'neon-slope', title: '네온 비탈', tagline: '끝없는 비탈을 공 하나로 굴러 내려가요', category: 'drive', engine: '3D', bg: ['#2a2340', '#1d3575'], gesture: 'move', how: '좌우로 움직여 장애물과 낭떠러지를 피해요', keys: '← → 이동', unit: 'm' },
  { slug: 'light-path', title: '불 켜는 길', tagline: '전선을 돌려 모든 전구를 켜요', category: 'puzzle', engine: '2D', bg: ['#232b41', '#1d3575'], gesture: 'tap', how: '칸을 눌러 전선을 돌리고 전구까지 이어요', unit: '단계' },
  { slug: 'rope-monkey', title: '밧줄 원숭이', tagline: '밧줄을 잡고 놓으며 숲을 날아가요', category: 'arcade', engine: '2D', bg: ['#bfe3cb', '#cbdaff'], gesture: 'hold', how: '누르고 있으면 밧줄을 잡고, 떼면 날아가요', keys: 'Space 누르고 있기', unit: 'm' },
  { slug: 'spiral-drop', title: '나선 낙하', tagline: '탑을 돌려 공이 떨어질 길을 열어요', category: 'arcade', engine: '3D', bg: ['#c5aefa', '#fff4f2'], gesture: 'drag', how: '좌우로 끌어 탑을 돌려요. 붉은 칸에 닿으면 끝나요', keys: '← → 돌리기' },
  { slug: 'fox-line', title: '한 줄 여우', tagline: '모든 칸을 한 번씩만 밟고 지나가요', category: 'puzzle', engine: '2D', bg: ['#fff1e5', '#ffb074'], gesture: 'draw', how: '여우에서 시작해 빈칸을 한 줄로 모두 이어요', keys: '방향키 이동', unit: '단계' },
  { slug: 'meteor-hunter', title: '유성 사냥꾼', tagline: '쏟아지는 유성을 쏘고 강화해요', category: 'action', engine: '2D', bg: ['#161e38', '#2a2340'], gesture: 'move', how: '우주선을 움직여요. 발사는 저절로 나가요', keys: 'WASD · 방향키 이동' },
  { slug: 'one-parking', title: '한 칸 주차', tagline: '좁은 자리에 흠집 없이 넣어 봐요', category: 'drive', engine: '3D', bg: ['#c5cce3', '#e9ecf5'], gesture: 'keys', how: '표시된 칸 안에 차를 완전히 넣고 멈춰요', keys: '방향키 운전 · Space 브레이크', unit: '단계' },
  { slug: 'snack-bar', title: '분식 한 접시', tagline: '밀려드는 주문을 순서대로 담아요', category: 'manage', engine: '2D', bg: ['#fdecec', '#fff1e5'], gesture: 'tap', how: '손님이 주문한 음식을 눌러 접시를 채워요', unit: '원' },
  { slug: 'tail-link', title: '꼬리 잇기', tagline: '반짝이를 먹고 가장 긴 꼬리가 되어요', category: 'action', engine: '2D', bg: ['#232b41', '#161e38'], gesture: 'move', how: '가리키는 쪽으로 가요. 다른 꼬리에 머리가 닿으면 끝나요', keys: '← → 방향 · Space 가속' },
  { slug: 'jamo-word', title: '자모 맞추기', tagline: '자음과 모음으로 숨은 낱말을 찾아요', category: 'puzzle', engine: '2D', bg: ['#fffdf8', '#e5edff'], gesture: 'keys', how: '여섯 번 안에 두 글자 낱말을 맞혀요', keys: '한글 자판 · Enter 확인', unit: '연승' },
  { slug: 'beat-bean', title: '박자 콩콩', tagline: '떨어지는 콩을 박자에 맞춰 튕겨요', category: 'arcade', engine: '2D', bg: ['#f6f2fe', '#ffbcac'], gesture: 'tap', how: '콩이 선에 닿을 때 그 줄을 눌러요', keys: 'D F J K' },
  { slug: 'paper-plane', title: '종이비행기', tagline: '고리를 지나며 노을 끝까지 날아요', category: 'drive', engine: '3D', bg: ['#ffbcac', '#aac3ff'], gesture: 'move', how: '움직이는 쪽으로 날아가요. 고리를 지나면 바람이 채워져요', keys: '방향키 조종' },
];

export const bySlug = (slug: string) => GAMES.find(g => g.slug === slug);
