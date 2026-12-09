export const pair = (en: string, zh: string) => ({ en, zh });
export const starter = (label: string, idea: string, zh: string, anchor: string, anchorZh: string, opening: string, middle: string, ending: string, openingZh: string, middleZh: string, endingZh: string) => ({
  label, idea: pair(idea, zh), anchor: pair(anchor, anchorZh),
  scenes: [pair(opening, openingZh), pair(middle, middleZh), pair(ending, endingZh)],
});
