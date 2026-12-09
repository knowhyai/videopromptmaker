const pair = (en: string, zh: string) => ({ en, zh });
const starter = (label: string, idea: string, zh: string, anchor: string, anchorZh: string, opening: string, middle: string, ending: string, openingZh: string, middleZh: string, endingZh: string) => ({
  label, idea: pair(idea, zh), anchor: pair(anchor, anchorZh),
  scenes: [pair(opening, openingZh), pair(middle, middleZh), pair(ending, endingZh)],
});

export const tracks = {
  cinematic: {
    label: 'Multi-Model Cinematic', short: 'Cinematic', icon: 'cinema', ratio: '16:9',
    description: 'Direct an intentional sequence with lenses, lighting, and controlled camera moves.',
    styles: [pair('35mm Film', '35毫米胶片'), pair('High-Contrast Noir', '高反差黑色电影'), pair('Natural Light', '自然光写实')],
    lock: pair('Preserve silhouette, wardrobe or product finish, key-light direction, and the established screen axis.', '锁定轮廓、服装或产品表面、主光方向和既定屏幕轴线。'),
    guard: pair('unmotivated rack focus, drifting horizon, flickering key light', '无动机变焦、地平线漂移、主光闪烁'),
    starters: [
      starter('Last train', 'A lone traveler in a rust-red coat catches the last train through a rain-soaked city.', '暴雨夜，一位穿铁锈红外套的旅人赶上城市最后一班列车。', 'Rust-red belted coat, one worn tan case in the left hand, rain-blue platform with warm carriage windows.', '铁锈红束腰外套，左手提磨旧的棕色皮箱，冷蓝雨夜站台与暖色车窗。', 'A puddle catches the amber train lights as the traveler steps into the reflection.', 'The traveler reaches the platform edge as the train brakes, case swinging once before settling.', 'Warm carriage light crosses the traveler’s coat as the doors close and the station slips away.', '旅人踏入积水倒影，琥珀色车灯掠过水面。', '列车刹停，旅人站在安全线内，皮箱摆动一次后停下。', '车门合拢，暖光扫过红外套，站台在窗外后退。'),
      starter('Midnight coffee', 'A night-shift barista makes one last espresso as the streetlights go out.', '夜班咖啡师在路灯熄灭时做最后一杯浓缩。', 'Ivory espresso cup, brushed steel machine, barista in a charcoal apron; amber counter light.', '象牙白杯、拉丝钢咖啡机、深灰围裙与琥珀色柜台灯。', 'An empty cup settles below the portafilter.', 'Espresso darkens the cup as the streetlight goes out beyond the window.', 'Steam rises by the counter lamp as the barista lifts the cup.', '空杯滑到手柄滤杯下。', '咖啡液落入杯中，窗外路灯熄灭。', '咖啡师举杯，柜台灯照亮蒸汽。'),
      starter('Desert arrival', 'A sun-worn electric coupe crosses a salt flat before sunrise.', '一辆风化的电动跑车在日出前穿过盐滩。', 'Sand-colored coupe with a black roof and thin amber running lights.', '沙色跑车、黑色车顶、细窄琥珀色行车灯。', 'Twin amber lights split the blue horizon.', 'The coupe follows one clean track across the salt crust.', 'Parked on the horizon, the coupe catches the first rim of sun.', '一对琥珀色车灯划开蓝色地平线。', '跑车沿单一车辙穿过盐壳。', '跑车停在远处，日出勾亮车顶。'),
    ],
  },
  'anime-drama': {
    label: 'Anime & Comic Drama', short: 'Anime Drama', icon: 'anime', ratio: '9:16',
    description: 'Block an emotional anime or motion-comic scene with repeatable character anchors.',
    styles: [pair('2D Cel Animation', '二维赛璐珞动画'), pair('2.5D Webtoon', '2.5D动态漫'), pair('Ink Manga Panels', '水墨漫画分镜')],
    lock: pair('Repeat eye shape, hair silhouette, outfit seams, signature accessory, and eyeline across panels.', '跨镜头保持眼型、发型轮廓、服装缝线、标志配饰和视线一致。'),
    guard: pair('eye-color swaps, outfit swaps, line boil, lip-sync drift', '瞳色突变、换装、线条抖动、口型漂移'),
    starters: [
      starter('Letter from tomorrow', 'A teenage courier finds a letter written by her future self.', '少女信使发现一封未来的自己写来的信。', 'Short ink-black fringe, blue courier jacket, brass satchel clasp, cream envelope with a red wax seal.', '墨黑短刘海、蓝色信使夹克、黄铜包扣、红蜡封的米色信封。', 'The courier freezes at the sight of her handwriting on an unfamiliar envelope.', 'She breaks the seal, unfolds the letter, and recognizes the way she dots her own name.', 'Her fingers tighten around the letter as she looks back toward the route she just took.', '信使在陌生信封上认出自己的笔迹，突然停步。', '她拨开蜡封展开纸页，认出自己的签名习惯。', '她握紧信纸，转头望向刚经过的路。'),
      starter('Lantern duel', 'Two young rivals meet under a lantern to settle a broken promise.', '两位年轻对手在灯笼下谈清被打破的约定。', 'One rival wears a slate scarf; the other wears a white collar and carries a folded ribbon.', '一人戴灰蓝围巾，另一人穿白领衣服，手持折好的丝带。', 'The lantern swings between two waiting silhouettes.', 'A folded ribbon passes between hands as both rivals hold their gaze.', 'Both step into the same pool of light and lower their hands.', '灯笼在两道人影之间摇晃。', '丝带从一只手交到另一只手，两人保持对视。', '两人走进同一片灯光，慢慢垂下手。'),
      starter('Rooftop promise', 'Two friends make a quiet promise before the city wakes.', '两位朋友在城市苏醒前，于天台许下安静的约定。', 'Friends with cream knit sleeves and a plum windbreaker, sharing a chipped blue thermos.', '米白针织袖和梅红风衣的两位朋友，共用一只磕碰过的蓝色保温瓶。', 'A thermos lid clicks on the rooftop rail.', 'One friend raises a pinky while the other looks across the skyline.', 'Their hands meet as the skyline warms.', '保温瓶盖轻碰天台栏杆。', '一人伸出小指，另一人望向天际线。', '天际线变暖，两只手轻轻勾在一起。'),
    ],
  },
  faceless: {
    label: 'Faceless Viral Video', short: 'Faceless', icon: 'faceless', ratio: '9:16',
    description: 'Build a three-second visual hook and voiceover-synced B-roll without showing a face.',
    styles: [pair('Atmospheric B-Roll', '氛围空镜'), pair('Desk Documentary', '桌面纪实'), pair('Product Macro', '产品微距')],
    lock: pair('Keep faces outside the frame and out of reflections, use one recurring object, and reserve central caption space.', '人物面孔不入镜也不反射，重复使用一个道具并预留中央字幕区。'),
    guard: pair('visible faces, mirrored faces, unrelated stock footage, baked captions', '露出面孔、镜中人脸、无关素材、生成式字幕'),
    starters: [
      starter('Forgotten key', 'Tell the mystery of a tiny key found inside a secondhand book.', '讲述旧书夹层里一枚小钥匙的谜团。', 'Tiny brass key, blue clothbound book, warm overhead desk light; hands only.', '黄铜小钥匙、蓝色布面书、暖色俯拍台灯，只露脸以下的双手。', 'A brass key falls from the book and spins to a stop.', 'An off-center shot shows a faint rectangular mark where the key rested.', 'The key fits a tiny box beside the book and the lid rises enough to show folded paper.', '黄铜钥匙从书里滑落，旋转后停下。', '偏心构图展示夹层里留下的淡淡方形痕迹。', '钥匙拧开书旁小盒，盒盖抬起，露出折纸。'),
      starter('Slow morning', 'Show how a five-minute desk reset changes the first hour of work.', '用俯拍展示五分钟桌面复位如何改变上班第一小时。', 'Oat-colored desk mat, small brass tray, black task notebook; only hands and objects.', '燕麦色桌垫、黄铜托盘、黑色笔记本，只拍双手与物件。', 'A hand reaches for a notebook hidden beneath clutter.', 'The hand clears the mat and puts loose items in a tray.', 'One task sits open in the notebook on the cleared desk.', '手在杂物下摸索笔记本。', '手清出台面，把小物件收进托盘。', '清爽桌面上的笔记本只写下一个任务。'),
      starter('Ice test', 'Compare melting ice on wood and metal at room temperature.', '比较室温中木板与金属板上冰块的融化速度。', 'Two equal ice cubes, pale wooden board, brushed steel tray, consistent overhead light.', '两块等大的冰、浅色木板、拉丝钢托盘与统一顶光。', 'Two ice cubes touch the surfaces at the same moment.', 'A close insert follows water spreading across the metal.', 'A matched overhead reveals the different-sized puddles.', '两块冰同时接触两种表面。', '细节特写跟随水在金属面上扩散。', '相同俯视构图显示两滩水的面积差。'),
    ],
  },
  'shorts-script': {
    label: 'Shorts & Reels Script', short: 'Shorts & Reels', icon: 'shorts', ratio: '9:16',
    description: 'Outline a hook, value beat, payoff, and call to action for a vertical short.',
    styles: [pair('Clean Tutorial', '简洁教程'), pair('Fast Editorial', '快切编辑'), pair('Creator Diary', '创作者日记')],
    lock: pair('Repeat the original comparison angle, preserve central caption room, and show the result at the cut.', '保持前后对比角度一致，预留中央字幕区，并在切点展示结果。'),
    guard: pair('illegible captions, dead air, mismatched before-and-after, cropped demonstration', '字幕难读、冷场、前后对比错位、示范出框'),
    starters: [
      starter('Better desk light', 'Show how rotating a desk lamp improves a phone video.', '演示转动台灯如何改善手机视频画面。', 'Cream desk lamp, red mug on a wood desk, identical phone framing for the comparison.', '米色台灯、木桌上的红杯，前后使用相同的手机机位。', 'A bright glare obscures part of the red mug.', 'A hand pivots the lamp to send the reflection out of the frame.', 'The mug is visible in the original framing; hold the improvement for a caption.', '明亮反光遮住红杯的一部分。', '手转动台灯，把反光移出画面。', '回到原来构图，停留展示清楚的红杯。'),
      starter('Paper loop', 'Teach a fast way to fold a sturdy paper stand for a name card.', '教观众快速折出稳固的纸质名牌支架。', 'Off-white paper, black name card, an overhead setup on a gray table.', '米白纸张、黑色名牌、灰桌俯拍。', 'A name card flops flat in the center of frame.', 'Hands crease a strip, then tuck the tab into a triangular loop.', 'The folded stand supports the card upright.', '名牌在画面中央倒下。', '双手压折纸条，把纸舌塞成三角环。', '折好的支架让名牌稳定立起来。'),
      starter('Cable rescue', 'Show one repeatable way to prevent charging cables falling behind a desk.', '教观众一个防止充电线滑到桌后的简单方法。', 'White charging cable, black clip, matte oak desktop, right-hand edge in view.', '白色充电线、黑夹子、哑光橡木桌面与右侧桌沿。', 'A charging cable slips over the desk edge.', 'A hand attaches a clip and threads the cable through it.', 'The cable stops at the clip when released.', '充电线滑过桌沿。', '手夹上夹子，再将线穿过。', '松开充电线，线被夹子挡住。'),
    ],
  },
  'stick-figure': {
    label: 'Stick Figure Animation', short: 'Stick Figure', icon: 'stick', ratio: '16:9',
    description: 'Animate bold readable poses and simple prop motion with consistent line work.',
    styles: [pair('Black Marker', '黑色马克笔'), pair('Chalkboard', '黑板粉笔'), pair('Graph Paper', '方格纸线稿')],
    lock: pair('One circular head, two arms, two legs, constant stroke width; exaggerate poses with readable silhouettes.', '圆形头、两臂两腿、线宽一致；用清晰剪影夸张表现姿势。'),
    guard: pair('extra joints, added limbs, inconsistent stroke weight, changing head shape', '多余关节、多肢、线宽漂移、头形变化'),
    starters: [
      starter('Stubborn door', 'A stick figure tries to pull a door that opens by pushing.', '火柴人使劲拉一扇应该推开的门。', 'Black ink figure with a round head and a square outline door on white paper.', '白纸上的圆头黑色火柴人与方形轮廓门。', 'The figure leans back on the handle with both arms straight.', 'The figure pauses, then tries one tentative push with one hand.', 'The door swings open and the figure steps through upright.', '火柴人双臂绷直，后仰拉门。', '它停住，用一只手试探地推门。', '门打开，火柴人直身走过去。'),
      starter('Paper airplane', 'A stick figure launches a paper plane that returns to its hand.', '火柴人掷出的纸飞机转一圈又飞回手里。', 'Black stick figure, triangular paper plane and plain graph-paper backdrop.', '黑色火柴人、三角形纸飞机、干净方格纸。', 'The figure cocks its arm with the plane tucked by its head.', 'The little plane draws an arc overhead while the figure follows with its eyes.', 'The figure catches the pointed plane in an open hand.', '火柴人把纸飞机举到头侧，准备投掷。', '飞机划过头顶，火柴人抬头跟随。', '火柴人摊开手，接住飞回来的飞机。'),
      starter('Missing line', 'A stick figure draws a bridge across a gap and walks over it.', '火柴人画一座桥跨过缺口，再走过去。', 'White chalk figure, thin chalk bridge, matte charcoal board.', '黑板上的白色火柴人与细粉笔桥。', 'The figure stops at the edge of a simple gap.', 'One arm traces a straight chalk bridge to the other side.', 'The figure crosses the chalk line and lands in a wide stance.', '火柴人在缺口边停下。', '它伸手画出一条通向对岸的直线桥。', '火柴人走过粉笔线，张开双腿站稳。'),
    ],
  },
  'kids-animation': {
    label: 'Kids Story & Nursery', short: 'Kids Story', icon: 'kids', ratio: '16:9',
    description: 'Direct a gentle preschool story with rounded characters and reassuring visual beats.',
    styles: [pair('Pastel Clay', '暖色黏土'), pair('Storybook Watercolor', '绘本水彩'), pair('Soft Felt Puppets', '软毡布偶')],
    lock: pair('Preserve rounded shapes, friendly faces, pastel colors, soft lighting, and gentle pacing.', '保持圆润造型、友善面孔、粉彩颜色、柔和光线与温和节奏。'),
    guard: pair('frightening faces, peril, violence, sharp hazards, flashing lights, sudden loud sounds, sexual content, unsafe imitable behavior', '恐怖面孔、危险、暴力、尖锐物、闪烁灯光、突发巨响、色情内容、危险模仿行为'),
    starters: [
      starter('Moon seed', 'A little clay rabbit plants a seed that opens into a tiny paper moon.', '黏土小兔种下一粒种子，它开出一轮小小的纸月亮。', 'Rounded peach rabbit, teal felt scarf, one blue pot with a yellow star.', '圆圆的桃色小兔、蓝绿色毡围巾、带黄星星的蓝花盆。', 'The rabbit holds the seed over the blue pot and smiles.', 'The rabbit pats soft soil and waits as two leaves unfold.', 'A tiny paper moon opens above the leaves; the rabbit claps softly.', '小兔微笑，把种子捧在蓝花盆上方。', '小兔轻拍泥土，等待两片叶子展开。', '叶片上方展开一轮纸月亮，小兔轻轻拍手。'),
      starter('Counting clouds', 'A sleepy bear and a bird count three cloud shapes together.', '犯困的小熊与小鸟一起数三朵不同形状的云。', 'Round cream bear, small yellow bird, soft blue watercolor sky.', '圆滚滚的米色小熊、小黄鸟、浅蓝水彩天空。', 'The bird points to a rounded cloud.', 'Two more clouds drift in, with clear space between their soft shapes.', 'The bear counts the three clouds with the bird and settles into the grass.', '小鸟指向一朵圆云。', '另两朵云慢慢飘来，轮廓柔和而彼此分明。', '小熊与小鸟数完三朵云，在草地上坐好。'),
      starter('The shared umbrella', 'A hedgehog shares a big leaf umbrella with a tiny frog.', '小刺猬与小青蛙共享一把大叶子雨伞。', 'Round soft felt hedgehog, green frog, one oversized lime leaf, pale peach boots.', '圆圆的软毡小刺猬、绿青蛙、一片大绿叶、浅桃色靴子。', 'The frog watches light drops land beside its toes.', 'The hedgehog lowers the broad leaf to make room for the frog.', 'They sit side by side beneath the leaf and watch small ripples fade.', '小青蛙看着微雨落在脚边。', '小刺猬放低大叶给青蛙留出空间。', '它们在叶下并排坐着，看涟漪慢慢散去。'),
    ],
  },
} as const;

export const models = {
  seedance: { label: 'Seedance', name: 'Seedance 2.0 / 2.5 · 即梦', syntax: 'Timed shot blocks → recurring subject anchor → action and camera → sound and cut continuity' },
  kling: { label: 'Kling', name: 'Kling 2.0 / 3.0 · 可灵', syntax: 'Subject anchor → action and physics → shot size and camera → lighting and texture' },
  veo: { label: 'Veo 3', name: 'Google Veo 3', syntax: 'Natural director prose → camera, environment and motion → dedicated audio cues' },
  sora: { label: 'Sora 2', name: 'OpenAI Sora 2', syntax: 'Continuous shot progression → concrete physical motion → tactile light and texture' },
  wan: { label: 'Wan / Gen-4', name: 'Wan 2.2 / Runway Gen-4', syntax: 'Compact positive motion directive → composition and lighting → separate artifact checklist' },
} as const;

export type Track = keyof typeof tracks;
export type Model = keyof typeof models;
export const trackIds = Object.keys(tracks) as Track[];
export const modelIds = Object.keys(models) as Model[];
export const energy = {
  calm: pair('Calm', '舒缓'), dynamic: pair('Dynamic', '活跃'),
  cinematic: pair('Cinematic', '电影感'), viral: pair('Viral Fast', '快节奏'),
};
export const durations = { 3: 15, 5: 30, 8: 60 } as const;
export type ShotCount = keyof typeof durations;
export const ratios = ['9:16', '16:9', '1:1'] as const;
export const languages = ['en', 'zh', 'both'] as const;
