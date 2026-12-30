export type Category = 'puzzle' | 'arcade' | 'action' | 'manage' | 'drive';
export type Gesture = 'tap' | 'drag' | 'swipe' | 'hold' | 'move' | 'keys' | 'aim' | 'draw';

export interface GameMeta {
  slug: string;
  title: string;
  tagline: string;
  category: Category;
  engine: '2D' | '3D';
  /** 무대 배경(위, 아래). 캔버스가 뜨기 전 자리 색으로도 쓴다. */
  bg: [string, string];
  gesture: Gesture;
  /** 첫 화면 안내 한 줄 */
  how: string;
  /** 이 게임이 쓰는 동작과 이름. 자판 그림과 키 바꾸기 창에 그대로 나온다 */
  ctl?: Partial<Record<Dir, string>>;
  /** 기본 키(core/keys.ts)와 다르게 두는 동작 */
  bind?: Partial<Record<Dir, string[]>>;
  /** 게임이 직접 읽는 키와 이름 */
  /** WASD로 움직이는 방식을 골랐을 때의 bind */ bindW?: Partial<Record<Dir, string[]>>;
  raw?: Record<string, string>;
  /** 자판 그림으로 보여 주기 어려운 조작 */
  keyNote?: string;
  unit?: string;
  isNew?: boolean;
  /** 도트 그림 게임 */
  pixel?: boolean;
}

export interface OverInfo {
  win?: boolean;
  title?: string;
  desc?: string;
  /** 주 버튼 글자. 기본은 '다시 하기' */
  primary?: string;
}

export type Dir = 'left' | 'right' | 'up' | 'down' | 'action' | 'action2' | 'action3' | 'action4' | 'action5';

export interface GameCtx {
  meta: GameMeta;
  mount: HTMLElement;
  /** 캔버스 아래쪽 DOM 조작 줄 */
  dock: HTMLElement;
  /** 자동 시연(미리보기 촬영 · 테스트) */
  demo: boolean;
  reduced: boolean;
  score: number;
  setScore(n: number): void;
  addScore(n: number): void;
  /** 점수 옆 보조 수치 */
  stat(id: string, label: string, value: string | number): void;
  toast(msg: string): void;
  over(info?: OverInfo): void;
  choose(title: string, options: ChoiceOption[]): Promise<number>;
  sfx: import('./audio').Sfx;
  store: { get<T>(key: string, def: T): T; set(key: string, v: unknown): void };
  input: { held(d: Dir): boolean; onPress(fn: (d: Dir) => void): () => void;
    /** raw에 적은 키를 누른 순간 */
    onKey(fn: (code: string) => void): () => void;
    /** 화면에 보여 줄 키 이름. 터치 기기에서는 빈 글자 */
    name(d: Dir): string };
  /** 터치 기기용 화면 버튼 */
  pad(dirs: Dir[], label?: Partial<Record<Dir, string>>): void;
}

export interface ChoiceOption { title: string; desc: string; tag?: string }

export interface GameInstance {
  start(): void;
  pause(): void;
  resume(): void;
  restart(): void;
  destroy(): void;
}

export type GameFactory = (ctx: GameCtx) => GameInstance | Promise<GameInstance>;
