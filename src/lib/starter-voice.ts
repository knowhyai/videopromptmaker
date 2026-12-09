// Each line is timed to the matching opening, turn, or payoff of a starter.
type Lines = readonly [string, string, string];
export const starterVoice: Record<string, { en: Lines; zh: Lines }> = {
  'Letter from tomorrow': { en: ['“That’s my writing.”', '“Tomorrow? That can’t be right.”', '“I have to go back.”'], zh: ['“这是我的笔迹。”', '“明天？不可能吧。”', '“我得回去。”'] },
  'Lantern duel': { en: ['“You came.”', '“I kept the ribbon.”', '“So did I keep my promise.”'], zh: ['“你来了。”', '“我还留着丝带。”', '“那个约定，我也还记得。”'] },
  'Rooftop promise': { en: ['“You’re up early.”', '“Promise we’ll come back?”', '“Same time next year.”'], zh: ['“你起得真早。”', '“说好了，还回来？”', '“明年同一时间。”'] },
  'Forgotten key': { en: ['“This fell out of the book.”', '“See the mark where it was pressed?”', '“It opens the little box.”'], zh: ['“这是从书里掉出来的。”', '“看，这里还留着压痕。”', '“原来它能打开这个小盒。”'] },
  'Slow morning': { en: ['“My first task was under all of this.”', '“Give everything loose one place to land.”', '“One clear surface. One task.”'], zh: ['“第一件事就压在这堆东西下面。”', '“给散落的小物件找一个固定位置。”', '“一张清爽桌面，一件待办。”'] },
  'Ice test': { en: ['“Same ice, different surfaces.”', '“Watch the water spread across the metal.”', '“The puddles tell the story.”'], zh: ['“同样的冰，两种表面。”', '“看水怎样在金属上散开。”', '“对比两滩水就明白了。”'] },
  'Better desk light': { en: ['“See the glare on the mug?”', '“Turn the lamp until the reflection slides away.”', '“Same angle, clearer video.”'], zh: ['“看见杯子上的反光了吗？”', '“转动台灯，直到反光移开。”', '“同一个角度，画面清楚多了。”'] },
  'Paper loop': { en: ['“Does your name card keep falling?”', '“Crease the strip and tuck the tab under.”', '“Now the card stands on its own.”'], zh: ['“名牌总是倒下来吗？”', '“压出折痕，把纸舌塞进下面。”', '“现在名牌可以自己站稳了。”'] },
  'Cable rescue': { en: ['“Here goes the cable again.”', '“Clip it to the edge and thread it through.”', '“Let go. It stays put.”'], zh: ['“线又要掉到桌后了。”', '“夹在桌沿，再把线穿过去。”', '“松手，线还留在这里。”'] },
  'Moon seed': { en: ['“The rabbit has a little seed.”', '“What will grow in the pot?”', '“A little moon. Hello, moon.”'], zh: ['“小兔有一颗小种子。”', '“花盆里会长出什么呢？”', '“是一轮小月亮。你好，月亮。”'] },
  'Counting clouds': { en: ['“Look, one cloud.”', '“Can you count the new clouds with me?”', '“One, two, three clouds.”'], zh: ['“看，一朵云。”', '“你能和我一起数新来的云吗？”', '“一、二、三，三朵云。”'] },
  'The shared umbrella': { en: ['“The frog can hear little raindrops.”', '“Is there room for one more?”', '“The leaf is big enough to share.”'], zh: ['“小青蛙听见了小雨滴。”', '“这里还能再坐一个吗？”', '“这片叶子够大，我们一起用吧。”'] },
};
