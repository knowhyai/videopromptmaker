import { pair, starter } from './track-content';

export const creatorTracks = {
  'pov-first-person': {
    label: 'POV First-Person', short: 'POV First-Person', icon: 'pov', ratio: '9:16',
    description: 'Direct a first-person short with eye-level framing and visible physical reactions.',
    styles: [pair('Immersive 35mm', '沉浸式35毫米'), pair('Helmet Cam', '头盔相机'), pair('Ground-Level POV', '低机位主观视角')],
    lock: pair('Stay at the viewpoint character’s eye height; repeat sleeve and hand details, grip, and direction of travel.', '固定主角眼睛高度，保持袖口、手部、握姿及移动方向一致。'),
    guard: pair('third-person cuts, detached hands, floating camera, sudden perspective changes', '第三人称切镜、漂浮双手、悬浮相机、透视突变'),
    starters: [
      starter('Wake up in 1348', 'POV: You wake up in 1348 as a market bell rings beyond a shutter.', '第一视角：你在1348年醒来，百叶窗外响起集市钟声。', 'Flax sleeves and two soot-smudged hands; a timber room opening onto a wet market lane.', '亚麻袖口和沾灰的双手，木屋外接湿漉漉的集市小巷。', 'Your hand slips into a sliver of dawn light.', 'You push open the shutter toward the bell.', 'You look down into the waking market.', '你的手伸入一线晨光。', '你循着钟声推开百叶窗。', '你低头看见苏醒的集市。'),
      starter('Orbital repair', 'An astronaut reaches for a drifting tether above Earth.', '宇航员在地球上空伸手抓住漂浮的安全绳。', 'White gloves, orange cuff, short silver tether, Earth below the visor.', '白手套、橙袖口、短银色安全绳，面罩下方可见地球。', 'The tether floats past your glove.', 'You steady one hand on the rail.', 'The clip closes under your thumb.', '安全绳飘过手套。', '你用一只手扶稳扶栏。', '搭扣在拇指下合上。'),
      starter('Rooftop cat', 'A stray cat crosses tiled roofs at dawn to find breakfast.', '一只流浪猫清晨穿过瓦屋顶寻找早餐。', 'Low feline eye level, white left paw and copper roof tiles.', '低猫眼视角、白色左前爪与铜色瓦片。', 'Your white paw tests a warm tile.', 'Your view dips and rises across a narrow gap.', 'You spot a bowl below a skylight.', '你的白爪踩上暖瓦片。', '视角起伏越过狭窄缝隙。', '你看见天窗下的一只碗。'),
    ],
  },
  'talking-pets': {
    label: 'Talking Pets', short: 'Talking Pets', icon: 'pets', ratio: '9:16',
    description: 'Stage comic dialogue and reaction shots for original anthropomorphic pets.',
    styles: [pair('Soft 3D Comedy', '柔和三维喜剧'), pair('Felt Sitcom', '毡布情景喜剧'), pair('Cel Pet Comedy', '赛璐珞萌宠喜剧')],
    lock: pair('Repeat breed, fur markings, ear shapes, scale and collar. Match each line to a single speaker.', '保持品种、毛色斑纹、耳形、比例与项圈。每句台词固定一个说话角色。'),
    guard: pair('breed drift, changing markings, human teeth, simultaneous dialogue, misaligned lip sync', '品种漂移、花纹变化、人类牙齿、同时说话、口型错位'),
    starters: [
      starter('The snack audit', 'A tabby cat audits a corgi’s suspiciously empty snack jar.', '虎斑猫审查柯基离奇变空的零食罐。', 'Orange tabby with white chin and blue collar; tan corgi with white blaze and red collar.', '白下巴蓝项圈的橘虎斑猫，白额纹红项圈的黄柯基。', 'The tabby tips the empty jar. “Inventory?”', 'The corgi hides a crumb. “Still counting.”', 'The tabby points at the crumb. “Count that.”', '虎斑猫倒转空罐：“库存？”', '柯基藏起碎屑：“还在盘点。”', '猫指向碎屑：“把那个也算上。”'),
      starter('Window meeting', 'A black cat reports a bird sighting at a very serious window meeting.', '一只黑猫在一本正经的窗边会议上报告发现小鸟。', 'Black shorthair, green eyes, white toe and round window.', '短毛黑猫、绿眼、一只白趾与圆窗。', 'The cat taps the glass. “Visitor.”', 'A bird lands. “Without an appointment.”', 'The bird flies away. “Meeting adjourned.”', '猫轻碰玻璃：“有访客。”', '小鸟落下：“没预约。”', '鸟飞走：“散会。”'),
      starter('Laundry coach', 'A poodle gives a pep talk to a sock that keeps falling.', '贵宾犬为一只总掉下去的袜子加油打气。', 'Cream curly poodle, plum bow, one striped sock.', '米白卷毛贵宾犬、梅色蝴蝶结与一只条纹袜。', 'The poodle lifts the sock. “Ready?”', 'It slides off the basket. “Good effort.”', 'The poodle wears it as a hat. “Promotion.”', '狗举起袜子：“准备好了吗？”', '袜子滑落：“够努力了。”', '狗把它戴上头：“你升职了。”'),
    ],
  },
  'mystery-horror': {
    label: 'Mystery & Horror', short: 'Mystery & Horror', icon: 'mystery', ratio: '9:16',
    description: 'Build suspense around a visual clue, an eerie pattern and its consequence.',
    styles: [pair('Low-Key Gothic', '低调哥特'), pair('Found Footage', '伪纪录影像'), pair('Archive Noir', '档案黑色电影')],
    lock: pair('Keep clue location, room geography, darkness level, and rim-light direction continuous.', '保持线索位置、房间布局、暗部亮度与轮廓光方向连贯。'),
    guard: pair('gratuitous gore, empty jump cuts, shifting clue placement, crushed shadows', '无意义血腥、无动机跳切、线索位置变化、暗部死黑'),
    starters: [
      starter('Room 13 rings', 'An empty hotel room rings its bell each time the hallway light goes out.', '走廊灯每次熄灭，空酒店客房就响铃。', 'Quiet green hallway, red bell cord, room 13 brass plate and cool left rim light.', '安静的绿走廊、红色铃绳、13号黄铜门牌与左侧冷轮廓光。', 'A bell rings in the unlit hallway.', 'The red cord moves under the door.', 'The light returns and the cord goes taut.', '未亮灯的走廊中铃声响起。', '红色铃绳在门下移动。', '灯光重亮，铃绳突然绷紧。'),
      starter('The missing minute', 'An archivist discovers the same missing minute in three station clocks.', '档案员发现三只车站时钟都少了一分钟。', 'Three brass clocks, a gray glove, pale moonlit archive.', '三只黄铜时钟、灰手套与淡月光档案室。', 'A clock jumps across one tick.', 'Two more hands skip at once.', 'A stopped watch still shows the missing minute.', '时钟跳过一格。', '另外两只指针同时跳动。', '一块停摆怀表还显示缺失的那一分钟。'),
      starter('Lantern rule', 'A caretaker must keep a lantern below the ferry rail until fog clears.', '雾散前，管理员必须让灯笼低于渡船栏杆。', 'Amber lantern, dark iron rail and silver river fog.', '琥珀灯笼、黑铁栏杆和银色河雾。', 'A lantern approaches the rail.', 'A second light moves inside the fog.', 'The caretaker lowers the lantern as both lights fade.', '灯笼靠近栏杆。', '雾中另一个光点移动。', '管理员放低灯笼，两点光逐渐消失。'),
    ],
  },
  'product-ad': {
    label: 'Product Ad', short: 'Product Ad', icon: 'product', ratio: '9:16',
    description: 'Build an e-commerce commercial with tactile macro inserts and a clean hero reveal.',
    styles: [pair('Sculptural Studio', '雕塑感棚拍'), pair('Lifestyle Light', '生活方式光线'), pair('Glass & Chrome', '玻璃与铬')],
    lock: pair('Preserve dimensions, material finish, label placement, and verified product details across shots.', '跨镜头保持尺寸、材质表面、标签位置与已确认的产品细节。'),
    guard: pair('invented claims, warped label, changing product geometry, impossible reflections', '虚构功效、标签变形、产品几何漂移、不可能的反射'),
    starters: [
      starter('Cobalt bottle', 'Show a cobalt refillable bottle moving from macro detail to a studio hero reveal.', '以微距细节开场，展示一只钴蓝色可重复灌装瓶的棚拍主镜头。', 'Unbranded matte cobalt cylinder, brushed cap, black plinth.', '无品牌哑光钴蓝圆瓶、拉丝瓶盖与黑色展台。', 'A narrow highlight sweeps the brushed cap.', 'The bottle turns to show its blue finish.', 'The bottle settles above a clean plinth.', '狭长高光扫过拉丝瓶盖。', '瓶身转动，露出蓝色表面。', '瓶子停在干净展台上方。'),
      starter('Pocket speaker', 'Reveal a pocket speaker with tactile mesh and one motion-controlled spotlight.', '用可控聚光灯展示有织网质感的口袋音箱。', 'Charcoal mesh, rounded edges, single amber dial.', '深灰织网、圆角与单个琥珀色旋钮。', 'A grazing light reveals the weave.', 'A thumb rotates the amber dial.', 'The speaker holds on a stone shelf.', '掠光显出编织纹理。', '拇指转动琥珀色旋钮。', '音箱停在石架上。'),
      starter('Trail shoe', 'Introduce a trail shoe from tread texture to early-morning lifestyle use.', '从鞋底纹理到清晨户外场景，介绍一只越野鞋。', 'Cream trail shoe, burnt-orange laces, deep graphite tread.', '米色越野鞋、焦橙色鞋带与深灰鞋底。', 'Side light traces the rubber tread.', 'Orange laces tighten under a hand.', 'The shoe lands on a sunlit rock.', '侧光勾出橡胶纹理。', '手收紧橙色鞋带。', '鞋落在有阳光的石头上。'),
    ],
  },
} as const;
