import arrowDown from '@phosphor-icons/core/assets/bold/arrow-down-bold.svg?raw';
import arrowLeft from '@phosphor-icons/core/assets/bold/arrow-left-bold.svg?raw';
import arrowRight from '@phosphor-icons/core/assets/bold/arrow-right-bold.svg?raw';
import arrowUp from '@phosphor-icons/core/assets/bold/arrow-up-bold.svg?raw';
import back from '@phosphor-icons/core/assets/regular/caret-left.svg?raw';
import close from '@phosphor-icons/core/assets/regular/x.svg?raw';
import controller from '@phosphor-icons/core/assets/fill/game-controller-fill.svg?raw';
import cursor from '@phosphor-icons/core/assets/duotone/cursor-click-duotone.svg?raw';
import drag from '@phosphor-icons/core/assets/duotone/hand-grabbing-duotone.svg?raw';
import heart from '@phosphor-icons/core/assets/regular/heart.svg?raw';
import heartFill from '@phosphor-icons/core/assets/fill/heart-fill.svg?raw';
import keyboard from '@phosphor-icons/core/assets/duotone/keyboard-duotone.svg?raw';
import lightning from '@phosphor-icons/core/assets/fill/lightning-fill.svg?raw';
import mapTrifold from '@phosphor-icons/core/assets/regular/map-trifold.svg?raw';
import moon from '@phosphor-icons/core/assets/regular/moon.svg?raw';
import move from '@phosphor-icons/core/assets/duotone/arrows-out-cardinal-duotone.svg?raw';
import pause from '@phosphor-icons/core/assets/regular/pause.svg?raw';
import play from '@phosphor-icons/core/assets/fill/play-fill.svg?raw';
import refresh from '@phosphor-icons/core/assets/regular/arrow-clockwise.svg?raw';
import search from '@phosphor-icons/core/assets/regular/magnifying-glass.svg?raw';
import shuffle from '@phosphor-icons/core/assets/regular/shuffle.svg?raw';
import soundOff from '@phosphor-icons/core/assets/regular/speaker-slash.svg?raw';
import soundOn from '@phosphor-icons/core/assets/regular/speaker-high.svg?raw';
import sun from '@phosphor-icons/core/assets/regular/sun.svg?raw';
import swipe from '@phosphor-icons/core/assets/duotone/hand-swipe-left-duotone.svg?raw';
import tap from '@phosphor-icons/core/assets/duotone/hand-tap-duotone.svg?raw';
import trophy from '@phosphor-icons/core/assets/duotone/trophy-duotone.svg?raw';
import undo from '@phosphor-icons/core/assets/regular/arrow-u-up-left.svg?raw';
import warning from '@phosphor-icons/core/assets/regular/warning-circle.svg?raw';

export const ICONS = {
  arrowDown, arrowLeft, arrowRight, arrowUp, back, close, controller, cursor, drag, heart, heartFill, keyboard, lightning, mapTrifold,
  moon, move, pause, play, refresh, search, shuffle, soundOff, soundOn, sun, swipe, tap, trophy, undo, warning,
};
export type IconName = keyof typeof ICONS;
export const icon = (n: IconName, size = 24) => `<span class="ic" style="--s:${size}px" aria-hidden="true">${ICONS[n]}</span>`;
