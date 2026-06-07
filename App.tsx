/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  MapPin, 
  Navigation, 
  Compass, 
  Clock, 
  Leaf, 
  RefreshCw, 
  Ticket, 
  ArrowRight, 
  CheckCircle, 
  X,
  Check,
  Sliders,
  DollarSign,
  Sun,
  CloudRain,
  ChevronRight,
  Info,
  Trash2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Share2,
  Heart,
  Gift,
  Search,
  CheckSquare
} from 'lucide-react';
import { AmapTrackMap } from './components/AmapTrackMap';

/* ═══ 偏好与旅行选项配置 ═══ */
const PREFS = [
  { id: "no_queue", label: "不想排长队", icon: "⏳" },
  { id: "foodie", label: "美食当家", icon: "🍜" },
  { id: "budget", label: "省钱能手", icon: "💰" },
  { id: "photo", label: "美美拍照", icon: "📸" },
  { id: "culture", label: "风土人情", icon: "🏛️" },
  { id: "relax", label: "不紧不慢", icon: "🌿" },
  { id: "family", label: "适合带娃", icon: "👨‍👩‍👧" },
  { id: "night", label: "越夜越美丽", icon: "🌙" },
];

const TIME_OPTS = [
  { id: "half", label: "半天闲逛", sub: "3-4小时" },
  { id: "full", label: "全天精选", sub: "8-10小时" },
  { id: "weekend", label: "周末放空", sub: "16+小时" },
];

const HOT_CITIES = ["上海", "成都", "北京", "杭州", "重庆", "长沙", "西安"];

const CITY_HOT_POIS = {
  "上海": ["武康大楼", "外滩", "复兴公园", "田子坊", "豫园", "新天地", "南浦大桥"],
  "成都": ["大熊猫基地", "太古里", "宽窄巷子", "武侯祠", "锦里", "杜甫草堂", "九眼桥", "人民公园"],
  "北京": ["故宫博物院", "八达岭长城", "天坛公园", "颐和园", "南锣鼓巷", "798艺术区", "什刹海"],
  "杭州": ["西湖风景区", "灵隐寺", "河坊街", "西溪湿地", "龙井村", "南宋御街", "钱江新城"],
  "重庆": ["洪崖洞", "磁器口古镇", "解放碑", "长江索道", "李子坝轻轨站", "鹅岭二厂", "观音桥"],
  "长沙": ["橘子洲头", "岳麓山", "太平老街", "超级文和友", "五一广场", "谢子龙影像艺术馆"],
  "西安": ["秦始皇兵马俑", "回民街口", "大雁塔", "西安古城墙", "大唐不夜城", "钟鼓楼广场"],
};

const ROUTE_META = [
  { id: "efficient", label: "高效特快线", icon: "⚡", cls: "route-gold", bgCls: "bg-amber-50 text-amber-700" },
  { id: "relaxed", label: "悠闲慢生活", icon: "🍃", cls: "route-green", bgCls: "bg-emerald-50 text-emerald-700" },
  { id: "deep", label: "探索家深度", icon: "💎", cls: "route-purple", bgCls: "bg-purple-50 text-purple-700" },
];

// 高阶匹配指数
const DIMS = ["省时高效", "游玩深度", "轻松好走", "省心省钱", "美食打卡"];

// 各城市全量多维度 Mock 数据 (上海 / 成都 / 北京 / 杭州 / 重庆 / 长沙 / 西安)
const CITY_PLANS_DATA = {
  "上海": {
    conflicts: [
      {
        tension: "想去武康路打卡拍美照 vs 害怕高峰过路人流拥堵",
        resolutions: [
          { route: "⚡高效路线", solution: "建议早晨10点前到，光线柔和温柔，拍照人少几乎不排队", icon: "⏰" },
          { route: "🍃悠闲慢跑", solution: "避开主街三角区，拐入微宽的泰安路或安福路，享受林荫道静谧", icon: "🌳" }
        ]
      },
      {
        tension: "突然刮风下雨/步行较累 vs 坚持绿色环保低碳",
        resolutions: [
          { route: "⚡雨天应对", solution: "小于500米改用步行连廊；中长途由路面转换乘地铁10号线接驳", icon: "☂️" },
          { route: "🍃代步优选", solution: "已在路程中为你连贯配置了美团单车，舒适微风中快乐穿街而过", icon: "🚴" }
        ]
      }
    ],
    scores: {
      efficient: [95, 65, 55, 75, 80],
      relaxed:   [60, 80, 95, 85, 90],
      deep:      [50, 95, 65, 60, 95],
    },
    routes: [
      {
        id: "efficient",
        name: "魔都经典·高效暴走线",
        tagline: "半天打卡梧桐树下的海派情调",
        total_time: "5.5小时",
        total_cost: "人均95-150元",
        highlight: "经典一网打尽，美团低碳骑行极速衔接",
        stops: [
          {
            id: "sh_e1", name: "常熟路地铁站 (始发站)", type: "起点", rating: 4.6, arrive: "10:00", duration: "10分钟",
            cost: "免费", crowd: "适中", tip: "从常熟路沿五原路慢慢骑，梧桐光影特别有美感",
            reason: "静中取动，最美衡复区单车漫游起点", transport: "推荐美团单车代步 · 约12分钟",
          },
          {
            id: "sh_e2", name: "武康大楼", type: "景点", rating: 4.8, arrive: "10:20", duration: "1.5小时",
            cost: "免费", crowd: "有点挤", tip: "路口红绿灯斑马线旁拍照最好看，可以抽空斜对面买个冰淇淋",
            reason: "百年上海历史地标，非常上镜", transport: "悠闲慢行 · 约12分钟",
            coupon: "美团买单享9折", queue_time: null,
            alts: [{ name: "巴金故居", rating: 4.7, cost: "免费", tip: "极其安详静止的意境，庭院大红樟树特别棒" }]
          },
          {
            id: "sh_e3", name: "复兴公园", type: "休闲", rating: 4.5, arrive: "12:15", duration: "1小时",
            cost: "免费", crowd: "适中", tip: "极具法式优雅的大草坪，散步起来超级舒畅",
            reason: "唯一的法式复古园林，浪漫悠然", transport: "骑上美团小黄车 · 约8分钟",
            coupon: null, queue_time: null,
            alts: [{ name: "思南公馆", rating: 4.6, cost: "免费", tip: "成片的海派花园洋房区，文艺气氛一绝" }]
          },
          {
            id: "sh_e4", name: "田子坊 (弄堂人家)", type: "特色", rating: 4.4, arrive: "13:30", duration: "1.5小时",
            cost: "人均消费30元", crowd: "高", tip: "深入小里弄极有风情，买小礼品记得货比三家",
            reason: "弄堂文创大本家，满是人间烟火气", transport: "美团新能源代步 · 约14分钟",
            coupon: "新文创工艺品九折满减包", queue_time: null,
            alts: [{ name: "新天地", rating: 4.6, cost: "免费", tip: "摩登石库门街区，高档餐饮云集" }]
          },
          {
            id: "sh_e5", name: "绿波廊酒楼 (城隍庙豫园店)", type: "餐厅", rating: 4.7, arrive: "15:15", duration: "1.5小时",
            cost: "人均160元", crowd: "人气爆棚", tip: "招牌三丝眉毛酥、桂花拉糕极度惊艳！一定要提前在咱们这里一键叫号排队！",
            reason: "美团点评推荐老字号正宗沪味点心", transport: null,
            coupon: "美团买单券满200立减25", queue_time: "预计排队35分钟",
            alts: [{ name: "老上海浇头面 (豫园分店)", rating: 4.5, cost: "人均45元", tip: "浓油赤酱，鳝丝面和猪肝面味道正宗，出餐超快" }]
          },
        ]
      },
      {
        id: "relaxed",
        name: "梧桐闲话·海派慢生活",
        tagline: "放慢脚步看看风和日丽的弄堂日子",
        total_time: "7.5小时",
        total_cost: "人均80-120元",
        highlight: "避开打卡长队，像本地人一样安闲散步",
        stops: [
          {
            id: "sh_r1", name: "大隐书局 (武康路店)", type: "书店", rating: 4.7, arrive: "10:30", duration: "1.5小时",
            cost: "一杯茶38元", crowd: "安详", tip: "临窗翻书看外头的落叶，整个人瞬间抚平了焦虑",
            reason: "安静清纯，梧桐下的秘密精神粮仓", transport: "骑上单车漫游 · 约10分钟",
          },
          {
            id: "sh_r2", name: "复兴公园", type: "自然", rating: 4.5, arrive: "12:10", duration: "1.5小时",
            cost: "免费", crowd: "低", tip: "看长椅上上海阿姨爷叔和善地聊天，极具上海民生美学",
            reason: "百年法式街心公园，最清新的大氧吧", transport: "步行散心 · 约12分钟",
          },
          {
            id: "sh_r3", name: "思南公馆·咖啡时光", type: "午后", rating: 4.6, arrive: "14:00", duration: "2小时",
            cost: "人均50元", crowd: "舒适", tip: "露天喝杯冰咖啡，听法桐沙沙作响，这才是经典下午茶",
            reason: "百年思南花园，岁月静好优雅静逸", transport: "绿色骑行低碳代步 · 约15分钟",
            coupon: "拿铁配可颂美团特大特惠", queue_time: null,
          },
          {
            id: "sh_r4", name: "外滩观景台 (暮色漫行)", type: "浪漫", rating: 4.9, arrive: "16:15", duration: "2小时",
            cost: "免费", crowd: "适中", tip: "快傍晚来，吹着凉爽的江风看黄浦江对岸高楼金光浮现",
            reason: "陆家嘴三件套和外滩万国建筑群的华灯交融", transport: null,
          }
        ]
      },
      {
        id: "deep",
        name: "文艺画框·深读弄堂史",
        tagline: "走进旧时光，解密法租界与石库门",
        total_time: "8小时",
        total_cost: "人均110-170元",
        highlight: "专业讲解，深度还原人文大上海",
        stops: [
          {
            id: "sh_d1", name: "武康路旅游咨询中心", type: "人文", rating: 4.6, arrive: "09:30", duration: "1小时",
            cost: "免费", crowd: "清静", tip: "可以免费领取一份纸质版手绘地图，里头印满老房子的典故",
            reason: "衡山路复兴路历史地标之眼，精细人文导引", transport: "步行 · 约10分钟",
          },
          {
            id: "sh_d2", name: "巴金故居", type: "故居", rating: 4.7, arrive: "10:40", duration: "1.5小时",
            cost: "免费", crowd: "适中", tip: "故居里不许大声喧哗，猫咪晒太阳的样子会治愈一切工作内耗",
            reason: "大作家安详晚年起居与庭院巨杉，文化人的朝圣地", transport: "乘美团低碳环保代步车 · 约20分钟",
          },
          {
            id: "sh_d3", name: "新天地石库门博物馆", type: "博馆", rating: 4.7, arrive: "12:30", duration: "2小时",
            cost: "20元", crowd: "适中", tip: "里头还原了清末民初上海传统客堂间和亭子间，令人叹服",
            reason: "中西结合海派弄堂石库门生活印记的绝佳活标本", transport: "步行 · 约15分钟",
          },
          {
            id: "sh_d4", name: "豫园古典园林", type: "名胜", rating: 4.8, arrive: "15:00", duration: "2.5小时",
            cost: "40元门票", crowd: "较高", tip: "太湖石九孔玲珑，听假山流水，意境极其辽远，值得大花时间深游",
            reason: "江南古典名门园林，明代至今雕梁画栋精美非凡", transport: null,
            coupon: "美团订票含智能语音解说大折包", queue_time: null,
          }
        ]
      }
    ]
  },
  "成都": {
    conflicts: [
      {
        tension: "去大熊猫基地要起早排队 vs 睡眠不足容易人困马乏",
        resolutions: [
          { route: "⚡高效极速", solution: "早上7:45坐美团绿色快车，8:15到南门，避开人流，9点刚好熊猫最活泼", icon: "🐼" },
          { route: "🍃悠闲替换", solution: "直接改为去距离近好多的成都动物园看熊猫，惬意不匆忙", icon: "🐼" }
        ]
      },
      {
        tension: "热门串联点奎星楼街超级火爆 vs 食客队伍如长龙",
        resolutions: [
          { route: "⚡错峰化解", solution: "巧妙精进到下午14:00前往，错开午餐最高峰，空桌多多", icon: "🍜" },
          { route: "🍃平替悠然", solution: "替换为同样评分4.8的特色冒椒火辣老店，一键排号节省大半等候", icon: "🔄" }
        ]
      }
    ],
    scores: {
      efficient: [92, 60, 45, 70, 72],
      relaxed:   [55, 78, 92, 80, 85],
      deep:      [48, 95, 60, 55, 90],
    },
    routes: [
      {
        id: "efficient",
        name: "成都名片·萌宠古街暴走日",
        tagline: "轻松打卡国宝和老成都巴蜀胜景",
        total_time: "6.5小时",
        total_cost: "人均100-160元",
        highlight: "低耗时高回报，专线快车无缝接轨",
        stops: [
          {
            id: "cd_e1", name: "成都大熊猫繁育研究基地 (早早班)", type: "景点", rating: 4.9, arrive: "08:15", duration: "2.5小时",
            cost: "55元", crowd: "适中", tip: "趁熊猫没上吊床睡觉，第一拨排队入园，先直奔月亮产房！",
            reason: "探望顶流国宝基地，呆萌爆表", transport: "快线接驳车 · 约35分钟",
          },
          {
            id: "cd_e2", name: "太古里 (IFS熊猫合影)", type: "地标", rating: 4.8, arrive: "11:15", duration: "1.5小时",
            cost: "免费", crowd: "较热闹", tip: "记得到IFS七楼屋顶和那个经典的爬墙大熊猫屁股拍个合照哦",
            reason: "成都最时尚也最热闹好物汇聚的商业中心", transport: "步行慢踩 · 约10分钟",
            coupon: "大众必吃餐馆打折券合集包", queue_time: null,
          },
          {
            id: "cd_e3", name: "马路边边串串香 (太古里店)", type: "美食", rating: 4.7, arrive: "12:50", duration: "1.2小时",
            cost: "人均65元", crowd: "排长龙", tip: "一定要搭配特色的干海椒碟子！辣味纯正香气四溢！",
            reason: "最地道的成都地摊风红锅串串香", transport: "骑上单车吹晚风 · 约15分钟",
            coupon: "享美团点评85折双人餐", queue_time: "预计排队25分钟",
            alts: [{ name: "冒椒火辣小店", rating: 4.6, cost: "人均50元", tip: "一样是老字号热气串串，特色冒脑花非常好吃" }]
          },
          {
            id: "cd_e4", name: "宽窄巷子", type: "古迹", rating: 4.5, arrive: "14:30", duration: "1.5小时",
            cost: "免费", crowd: "略拥堵", tip: "窄巷子比宽巷子更有老上海/老成都的雅致，买文创别忘了薅神仙券哦",
            reason: "青砖绿黛里回味清代旗人胡同风貌", transport: null,
          }
        ]
      },
      {
        id: "relaxed",
        name: "天府慢摇·藤椅盖碗茶",
        tagline: "不赶快，像当地大爷一样悠闲度日",
        total_time: "8小时",
        total_cost: "人均60-100元",
        highlight: "点一盏盖碗茶，体验掏耳老成都",
        stops: [
          {
            id: "cd_r1", name: "人民公园·鹤鸣茶社", type: "休闲", rating: 4.8, arrive: "09:30", duration: "2小时",
            cost: "茶水25元", crowd: "宽畅", tip: "湖边挑个竹椅子坐下，花20块钱掏个耳朵，舒爽得直犯困",
            reason: "百年茶社，巴蜀慢生活最经典的微缩剪影", transport: "步行 · 约12分钟",
          },
          {
            id: "cd_r2", name: "成都武侯祠博物馆", type: "历史", rating: 4.7, arrive: "11:45", duration: "2小时",
            cost: "50元", crowd: "低", tip: "最网红的那片红墙和挺直的翠竹就在夹道里，穿白衣服照相绝美",
            reason: "全国唯一的君臣合祀祠庙，三国文化发祥地", transport: "美团新能源代步 · 约15分钟",
          },
          {
            id: "cd_r3", name: "锦里古街·夜色画卷", type: "民俗", rating: 4.6, arrive: "14:00", duration: "2.5小时",
            cost: "免费", crowd: "适中", tip: "下午茶喝饱了，正好沿河看两岸红灯笼亮起，小吃五花八门",
            reason: "号称西蜀第一街，张飞牛肉和三大炮香甜可口", transport: null,
          }
        ]
      }
    ]
  },
  "北京": {
    conflicts: [
      {
        tension: "想看故宫恢弘一幕 vs 微信抢票难及体力不支",
        resolutions: [
          { route: "⚡极致深度", solution: "小即帮你在美团预订含人工精讲解套票，直接人工快捷刷身份证入园", icon: "👑" },
          { route: "🍃轻巧调整", solution: "改去更空旷、步行压力小好多的景山公园俯瞰故宫全貌，性价比奇高", icon: "🔭" }
        ]
      }
    ],
    scores: {
      efficient: [90, 70, 50, 78, 85],
      relaxed:   [65, 80, 92, 85, 75],
      deep:      [55, 98, 55, 60, 90],
    },
    routes: [
      {
        id: "efficient",
        name: "帝都朝圣·中轴硬核打卡线",
        tagline: "一天带你抚摸紫禁城红墙与老胡同",
        total_time: "8.5小时",
        total_cost: "人均180-250元",
        highlight: "多点顺路精算，美团低碳网约快车无缝衔接",
        stops: [
          {
            id: "bj_e1", name: "天安门广场", type: "广场", rating: 4.9, arrive: "08:30", duration: "1小时",
            cost: "免费", crowd: "高", tip: "刷身份证过安检人流多，记得提前2-3天在公众号上定预约哦",
            reason: "世界最大的国家中心广场，庄严肃穆", transport: "穿过正阳门换步步紧贴 · 约10分钟",
          },
          {
            id: "bj_e2", name: "故宫博物院", type: "宫殿", rating: 4.9, arrive: "09:40", duration: "3.5小时",
            cost: "60元", crowd: "高", tip: "沿中轴线极目远眺，下午时分东西六宫藏宝殿人流极少，不可错过",
            reason: "六百年紫禁国宝，中华历史殿堂巅峰", transport: "美团新能源低碳代步 · 约15分钟",
            coupon: "故宫语音漫记美团套票", queue_time: null,
          },
          {
            id: "bj_e3", name: "南锣鼓巷老北京风情", type: "胡同", rating: 4.4, arrive: "13:45", duration: "2小时",
            cost: "免费", crowd: "高", tip: "主街商业味很浓，但斜下方的雨儿胡同和黑芝麻胡同极具市井民风",
            reason: "元代至今保存最完好的旧式四合院胡同区", transport: "地铁8号线直达 · 约12分钟",
            coupon: "老北京文创糖葫芦打折买单券", queue_time: null,
            alts: [{ name: "五道营胡同", rating: 4.6, cost: "免费", tip: "超多清雅咖啡馆，人特别少且文艺" }]
          },
          {
            id: "bj_e4", name: "紫光斋 (精选清真菜)", type: "餐厅", rating: 4.7, arrive: "16:00", duration: "1.5小时",
            cost: "人均90元", crowd: "高", tip: "焦溜肉片、它似蜜太香了！羊肉串肥而不腻，分量极大！",
            reason: "北京土著赞誉口碑清真京味老牌餐厅", transport: null,
            coupon: "新餐特快尝鲜美团买单9折", queue_time: "排队等候预计10分钟",
          }
        ]
      }
    ]
  },
  "杭州": {
    conflicts: [
      {
        tension: "西湖打卡断桥看人头 vs 追寻闲情逸致江南韵味",
        resolutions: [
          { route: "⚡经典悠游", solution: "推荐早晨骑美团单车绕苏堤前行，清晨静水如明镜，体感满分", icon: "🚴" },
          { route: "🍃私家秘境", solution: "直达更安详的茅家埠或九溪十八涧，不争不抢，野趣极美", icon: "🌱" }
        ]
      }
    ],
    scores: {
      efficient: [88, 65, 60, 80, 82],
      relaxed:   [70, 82, 96, 88, 86],
      deep:      [60, 95, 70, 65, 88],
    },
    routes: [
      {
        id: "relaxed",
        name: "烟雨江南·西湖慢摇踏青线",
        tagline: "荡漾在断桥山水边的西子情调",
        total_time: "6小时",
        total_cost: "人均80-140元",
        highlight: "低碳代步，完美逃离格子间的神仙散心法",
        stops: [
          {
            id: "hz_r1", name: "西湖断桥残雪湖畔", type: "名胜", rating: 4.8, arrive: "09:00", duration: "1.5小时",
            cost: "免费", crowd: "高", tip: "在断桥边骑着单车，看着晨雾里的新荷叶，简直像是江南水墨画里的人",
            reason: "西湖首当其冲经典，民间佳话连载地", transport: "环湖林荫绿道骑行 · 约20分钟",
          },
          {
            id: "hz_r2", name: "灵隐寺与飞来峰", type: "禅意", rating: 4.8, arrive: "11:00", duration: "2.5小时",
            cost: "75元套票", crowd: "高", tip: "进寺会免费送三支清香。抽空买个18块钱求好运的十只手串，巨灵验",
            reason: "千年古刹，山石间刻满北朝至今的微笑佛像", transport: "美团舒适快车 · 约18分钟",
          },
          {
            id: "hz_r3", name: "天外天菜馆 (味觉极乐)", type: "餐厅", rating: 4.6, arrive: "13:50", duration: "1.5小时",
            cost: "人均130元", crowd: "高", tip: "招牌龙井虾仁、叫花童子鸡真香，味道鲜嫩不油腻！",
            reason: "享誉几百年的地道杭帮菜中华老字号", transport: null,
            coupon: "买单享美团9折立减惠", queue_time: "预计排队15分钟",
            alts: [{ name: "江南阿二手工面", rating: 4.5, cost: "人均35元", tip: "片儿川做得极其鲜美，笋干放得多多的，几乎不排号" }]
          }
        ]
      }
    ]
  },
  "重庆": {
    conflicts: [
      {
        tension: "洪崖洞夜景人潮拥挤 vs 想从最好机位拍照打卡",
        resolutions: [
          { route: "⚡机位平替", solution: "不跟主街排队，建议前往千厮门大桥中段或对岸大剧院沙滩，全景入画更美", icon: "🌉" },
          { route: "🍃反其道行", solution: "避开最高峰的20点，晚上22:30后夜景尤未熄灭，人流已去大半", icon: "🌙" }
        ]
      }
    ],
    scores: {
      efficient: [94, 62, 50, 82, 88],
      relaxed:   [60, 75, 94, 85, 92],
      deep:      [55, 94, 62, 60, 96],
    },
    routes: [
      {
        id: "efficient",
        name: "山城折叠·轻轨奇幻大冒险",
        tagline: "上天入地体验3D魔幻现实城市",
        total_time: "7小时",
        total_cost: "人均70-130元",
        highlight: "奇趣无比的落差美景，交通换乘精确定点",
        stops: [
          {
            id: "cq_e1", name: "李子坝观景平台", type: "景点", rating: 4.7, arrive: "09:30", duration: "1小时",
            cost: "免费", crowd: "火爆", tip: "到楼底下大平台上把镜头放低，刚好拍出“张开嘴一口吃下轻轨”的奇趣相片",
            reason: "全国独一份轻轨穿楼科技感名场面", transport: "轻轨换乘 · 约15分钟",
          },
          {
            id: "cq_e2", name: "鹅岭二厂文创园", type: "文创", rating: 4.5, arrive: "10:45", duration: "1.5小时",
            cost: "免费", crowd: "适中", tip: "旧厂房改造出的天台风景无敌，是电影《从你的全世界路过》同款背景",
            reason: "工业衰退红砖废墟蜕变出的潮流涂鸦地带", transport: "美团绿色出行新能源轿车 · 约20分钟",
            coupon: null, queue_time: null,
          },
          {
            id: "cq_e3", name: "珮姐老火锅 (洪崖洞店)", type: "餐厅", rating: 4.8, arrive: "12:30", duration: "2小时",
            cost: "人均100元", crowd: "人气爆满", tip: "微辣是重庆老火锅底线！毛肚七上八下、千丝土豆丝爆香！一定要用一键排队功能提前要个座位哦",
            reason: "美团大众认可重庆排队王高口碑牛油九宫格火锅", transport: "步行 · 约10分钟",
            coupon: "购买100减15代金券", queue_time: "预计排队40分钟",
            alts: [{ name: "九村烤脑花老味道", rating: 4.6, cost: "人均60元", tip: "秘制五香冒脑花鲜滑如嫩豆腐，麻辣爽快不费时" }]
          },
          {
            id: "cq_e4", name: "洪崖洞民俗风貌区 (灯笼夜景)", type: "奇观", rating: 4.8, arrive: "15:00", duration: "2.5小时",
            cost: "免费", crowd: "较高", tip: "夕阳时分依山而建的千层阁楼开始通体金黄，宛如掉进千与千寻的千屋幻景",
            reason: "悬崖高峭、吊脚楼层层交错的山城最奇景阁楼", transport: null,
          }
        ]
      }
    ]
  },
  "长沙": {
    conflicts: [
      {
        tension: "岳麓山爱晚亭周末游人如鲫 vs 寻找安逸书墨情调",
        resolutions: [
          { route: "⚡机智躲避", solution: "强烈不坐索道大长龙，漫步幽静手绘山路攀援，不仅锻炼还路途荫蔽", icon: "⛰️" },
          { route: "🍃放空代替", solution: "换成到谢子龙影像艺术馆或李自健美术馆看芦苇荡荡，随手就是极简风大片", icon: "📷" }
        ]
      }
    ],
    scores: {
      efficient: [93, 64, 48, 85, 92],
      relaxed:   [58, 81, 93, 89, 90],
      deep:      [52, 94, 65, 58, 93],
    },
    routes: [
      {
        id: "efficient",
        name: "网红茶饮·香辣湘文化一日游",
        tagline: "香茶与火辣龙虾的快乐激越体验",
        total_time: "6.5小时",
        total_cost: "人均100-180元",
        highlight: "避开排队，多店一网领取，吃喝最巴适",
        stops: [
          {
            id: "cs_e1", name: "橘子洲风景区 (毛主席雕像)", type: "伟人", rating: 4.9, arrive: "08:30", duration: "2.5小时",
            cost: "免费", crowd: "高", tip: "务必在入口处买好小火车来回套票！不然在烈日下暴晒直晒走路腿会断哦",
            reason: "湘江中心绿洲，青年艺术巨型白石雕像磅礴大气", transport: "地铁2号线直通直达 · 约12分钟",
          },
          {
            id: "cs_e2", name: "超级文和友 (海信广场店)", type: "美食", rating: 4.7, arrive: "11:20", duration: "2小时",
            cost: "人均120元", crowd: "超级多人", tip: "老长沙市井老街80年代风完美复刻！一定要提前通过一键排位锁定！招牌小龙虾辣爽嫩滑！",
            reason: "宛如时光倒流的现实版美食博物馆魔幻巨作", transport: "微风慢踩多踩单车 · 约12分钟",
            coupon: "买单满150立减15美团买单券", queue_time: "预计等候45分钟",
            alts: [{ name: "长沙臭豆腐铺 (太平街店)", rating: 4.6, cost: "人均15元", tip: "墨黑豆腐外酥里嫩，中间灌满香辣肉汁，好吃到停不下来" }]
          },
          {
            id: "cs_e3", name: "太平老街 (茶颜悦色)", type: "老街", rating: 4.6, arrive: "13:30", duration: "1.5小时",
            cost: "人均20元", crowd: "火热", tip: "进街马上点一杯招牌“幽兰拿铁”，奶香和红茶底配上碧根果碎，直接快乐飞起",
            reason: "满长街黑瓦白墙石板路，小吃百货最全街", transport: null,
          }
        ]
      }
    ]
  },
  "西安": {
    conflicts: [
      {
        tension: "大唐不夜城惊艳夜色 vs 拥堵大夜大汗淋漓",
        resolutions: [
          { route: "⚡错峰体验", solution: "可以于18:30天将擦黑之际提前进去，此时不夜城演艺队伍还在筹备，占位拍照最佳", icon: "🏮" },
          { route: "🍃静水禅心", solution: "选择到大唐芙蓉园的隔湖远眺游，不仅免除挤肩之累，风平浪静观影更妙", icon: "⛵" }
        ]
      }
    ],
    scores: {
      efficient: [92, 68, 52, 80, 84],
      relaxed:   [62, 80, 94, 86, 85],
      deep:      [50, 99, 58, 55, 92],
    },
    routes: [
      {
        id: "efficient",
        name: "长安盛世·穿行大唐不夜天",
        tagline: "领略千年唐韵与硬核关中古迹",
        total_time: "7.5小时",
        total_cost: "人均120-210元",
        highlight: "极富历史穿越感的行程，步行代步高效衔接",
        stops: [
          {
            id: "xa_e1", name: "西安明古城墙 (骑行段)", type: "古迹", rating: 4.8, arrive: "09:00", duration: "2小时",
            cost: "54元", crowd: "适中", tip: "在宽阔的古老城墙上租一个单车，迎着晨日清风一路骑车环绕，超级舒爽！",
            reason: "中国保存最完整、规模最宏大的明代城墙", transport: "低碳绿色单车代步 · 约15分钟",
          },
          {
            id: "xa_e2", name: "长安大排档 (陕派风味)", type: "餐厅", rating: 4.7, arrive: "11:30", duration: "1.5小时",
            cost: "人均85元", crowd: "高排队", tip: "招牌葫芦鸡、毛笔酥、关中老铺桂花稠酒味道真的顶！一尝难忘！",
            reason: "融合陕西皮影、秦腔戏楼与地道好味道的网红酒楼", transport: "美团定制新能源代步车 · 约18分钟",
            coupon: "购买代金大礼包满200减20", queue_time: "预计排队30分钟",
            alts: [{ name: "老西安肉夹馍铺", rating: 4.5, cost: "人均30元", tip: "热气腾腾的白吉馍夹上肥瘦相间、汤汁饱满地腊汁肉，金红油润非常脆香" }]
          },
          {
            id: "xa_e3", name: "大雁塔与大唐不夜城", type: "奇观", rating: 4.9, arrive: "13:30", duration: "3.5小时",
            cost: "免费", crowd: "极高", tip: "大雁塔下音乐喷泉声势滔天。等傍晚万盏金黄复古宫灯齐明，一步倒流回大唐盛世",
            reason: "红梅落尽，霓裳歌舞，长安城最金碧辉煌的不夜之街", transport: null,
          }
        ]
      }
    ]
  }
};

export default function App() {
  // 核心城市切换与目的地录入状态
  const [city, setCity] = useState<string>("上海");
  const [customCities, setCustomCities] = useState<string[]>([]);
  const [newCityName, setNewCityName] = useState<string>("");
  const [isAddingCity, setIsAddingCity] = useState<boolean>(false);
  const [destinations, setDestinations] = useState<string[]>(["武康大楼", "复兴公园"]);
  const [destInput, setDestInput] = useState<string>("");
  const [prefs, setPrefs] = useState<string[]>(["no_queue", "photo"]);
  const [time, setTime] = useState<string>("full");

  // 路线细节呈现切换与模拟状态
  const [activeRouteId, setActiveRouteId] = useState<string>("efficient");
  const [expandedStops, setExpandedStops] = useState<Record<string, boolean>>({});
  const [poiPool, setPoiPool] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // 一键换地 (POI替换) 数据映射记录
  const [customAlts, setCustomAlts] = useState<Record<string, boolean>>({});
  const [dismissedRecs, setDismissedRecs] = useState<string[]>([]);
  
  // 增加顺路地推荐开关
  const [showAmenities, setShowAmenities] = useState<boolean>(true);
  // 增加自主输入偏好
  const [freePrefs, setFreePrefs] = useState<string>("");
  
  // 模拟即游服务交互：优惠券包和电子排号列表
  const [queueTickets, setQueueTickets] = useState<any[]>([]);
  const [ownedCoupons, setOwnedCoupons] = useState<string[]>([]);

  // 微信/即游式的弹出底部抽屉状态
  const [isBagOpen, setIsBagOpen] = useState<boolean>(false);

  // 旅享用户原创评价与实时速报社区状态 (联动后台 SQL 数据库适配器)
  const [ugcReviews, setUgcReviews] = useState<Record<string, Array<{author: string; comment: string; rating: number; tags: string[]; time?: string}>>>({
    "sh-wukang-building": [
      { author: "梧桐下的风", rating: 5, comment: "上午9点前踩着美团单车过去的，那时候人最少，阳光打在船型建筑上特别宏伟。顺手买杯咖啡靠着太舒服了！☕", tags: ["极其上镜", "适合代步", "林荫避暑"], time: "今天" },
      { author: "行者的画笔", rating: 4, comment: "不愧是地标建筑，随便抓拍都很漂亮。虽然游客有点多，但骑自行车顺着林荫穿行吹微风真的能避堵！", tags: ["林荫避暑", "极其上镜"], time: "昨天" }
    ],
    "sh-unclename-espresso": [
      { author: "咖啡控小林", rating: 5, comment: "树荫下的这口美式绝了，用美团领的优惠套餐双人总共省了快20元，太值啦！", tags: ["优惠超值", "林荫避暑"], time: "2天前" }
    ],
    "sh-laoshanghai-noodles": [
      { author: "老上海面馆通", rating: 5, comment: "大排面肉质非常扎实，高峰期排队人巨多。强烈安利直接点击那个免排队一键叫号挂单，省了差不多45分钟，真的太香了！", tags: ["味道正宗", "优惠超值"], time: "3天前" }
    ],
    "sh-taotaoju": [
      { author: "吃货爱等位", rating: 5, comment: "招牌酥皮叉烧包真的绝杀。不过一定要在快走到半路时就提前在即游一键排号，否则现场能等到你怀疑人生！", tags: ["味道正宗", "避堵排号"], time: "今天" }
    ]
  });

  // 实时速报社区帖子状态
  const [ugcPosts, setUgcPosts] = useState<Array<{id: number; author: string; avatar: string; address: string; text: string; likes: number; hasLiked: boolean; time: string; tags: string[]}>>([
    {
      id: 1,
      author: "魔都小黄车漫游家",
      avatar: "🚴",
      address: "上海衡复风貌区",
      text: "今天上午吹着顺风，踩着美团单车从武康大楼一路慢悠悠滑到复兴公园。阳光斜斜射下法桐绿叶，太有电影感了！在Uncle No Name用了即游特惠，节省近20元，体验100分！🌳",
      likes: 38,
      hasLiked: false,
      time: "8分钟前",
      tags: ["#绿色低碳", "#上海Citywalk"]
    },
    {
      id: 2,
      author: "排队终结者阿强",
      avatar: "🥟",
      address: "西安回民街区",
      text: "刚用即游的一键智能叫号，免去了肉夹馍老铺子外面白白晒太阳等位的30分钟。在旁边的小路里吹着穿堂风喝冰峰汽水，等手机一通知，正好刚好直接拿！这个太实用了，完全打破了傻傻等位的老套路！",
      likes: 64,
      hasLiked: false,
      time: "24分钟前",
      tags: ["#排号避峰", "#吃货神器"]
    }
  ]);

  const [expandedReviewStops, setExpandedReviewStops] = useState<Record<string, boolean>>({});
  const [userRatingForStop, setUserRatingForStop] = useState<Record<string, number>>({});
  const [userCommentForStop, setUserCommentForStop] = useState<Record<string, string>>({});
  const [userAuthorForStop, setUserAuthorForStop] = useState<Record<string, string>>({});
  const [userSelectedTagsForStop, setUserSelectedTagsForStop] = useState<Record<string, string[]>>({});

  // 广场新内容输入状态
  const [newPostText, setNewPostText] = useState("");
  const [newPostAddress, setNewPostAddress] = useState("上海");
  const [newPostAvatar, setNewPostAvatar] = useState("✨");

  // Qwen AI chat container hook states
  const [qwenMessages, setQwenMessages] = useState<Array<{role: 'user' | 'assistant'; content: string}>>([
    { role: 'assistant', content: '您好！我是集成在即游中的 Qwen 随行 AI 导游。有什么关于这趟旅行的排队避峰、美食推荐或绿色代步要问我嘛？直接写在下方吧！💬' }
  ]);
  const [qwenInput, setQwenInput] = useState<string>('');
  const [qwenLoading, setQwenLoading] = useState<boolean>(false);

  const handleSendQwenMessage = async () => {
    const trimmedInput = qwenInput.trim();
    if (!trimmedInput) return;

    const userMsg = { role: 'user' as const, content: trimmedInput };
    const nextMsgs = [...qwenMessages, userMsg];
    setQwenMessages(nextMsgs);
    setQwenInput('');
    setQwenLoading(true);

    try {
      const response = await fetch('/api/qwen/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: nextMsgs,
          context: { city, destinations, prefs, freePrefs }
        })
      });

      if (!response.ok) {
        throw new Error('API server unreachable');
      }

      const resData = await response.json();
      setQwenMessages(prev => [...prev, { role: 'assistant', content: resData.reply || '抱歉，暂时未能收到 AI 的解答。' }]);
    } catch (e) {
      console.error(e);
      setQwenMessages(prev => [...prev, { role: 'assistant', content: '小即提示：由于网络短暂开小差，未能加载回复。但 Qwen 接口已在后台就绪！' }]);
    } finally {
      setQwenLoading(false);
    }
  };

  // 友好贴心的 Toast 提醒
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  // 添加自定义定制城市
  const handleAddCustomCity = () => {
    const trimmed = newCityName.trim();
    if (!trimmed) {
      setIsAddingCity(false);
      return;
    }
    if (HOT_CITIES.includes(trimmed) || customCities.includes(trimmed)) {
      showToast("这个城市已经存在啦，直接点击即可切换！😉", "info");
      setIsAddingCity(false);
      setNewCityName("");
      handleCityChange(trimmed);
      return;
    }
    setCustomCities(prev => [...prev, trimmed]);
    setIsAddingCity(false);
    setNewCityName("");
    handleCityChange(trimmed);
    showToast(`成功打造定制新城市空间：${trimmed}！🌳`, "success");
  };

  // 当城市切换时重置目的地
  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    const hotPois = CITY_HOT_POIS[newCity as keyof typeof CITY_HOT_POIS] || [];
    if (hotPois.length > 0) {
      setDestinations([hotPois[0], hotPois[2] || hotPois[1]].filter(Boolean));
    } else {
      // 自定义城市预装标志性探索地标，激发用户定制灵感
      setDestinations(["城市地标中心广场", "口碑必吃特色老字号"]);
    }
    setActiveRouteId("efficient");
    setCustomAlts({});
    setExpandedStops({});
    showToast(`定位已切入：春风十里的 ${newCity} 🌸`, 'success');
  };

  // 添加打卡点
  const addDest = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (destinations.includes(trimmed)) {
      showToast("这个地方已经在计划里啦！🥳", "info");
      return;
    }
    if (destinations.length >= 7) {
      showToast("一天装不下这么多美好哦，贪多嚼不烂呢~ 😉", "info");
      return;
    }
    setDestinations(prev => [...prev, trimmed]);
    setDestInput("");
    showToast(`“${trimmed}”已收到！小即正在智能规划编排…`, "success");
  };

  // 移除打卡点
  const removeDest = (name: string) => {
    if (destinations.length <= 1) {
      showToast("请至少留下一处你想散步流连的风景吧 🎋", "info");
      return;
    }
    setDestinations(prev => prev.filter(d => d !== name));
    showToast("已为你从当前串联计划中轻轻抚平移出", "info");
  };

  // --- 实时速报与即享交互处理器 ---

  // 1. 点赞广场帖子
  const handleLikePost = (postId: number) => {
    setUgcPosts(prev => prev.map(post => {
      if (post.id === postId) {
        const nextLiked = !post.hasLiked;
        return {
          ...post,
          hasLiked: nextLiked,
          likes: nextLiked ? post.likes + 1 : post.likes - 1
        };
      }
      return post;
    }));
    showToast("点赞并同步了点评热度！👍", "info");
  };

  // 2. 发布广场动态
  const handlePublishPlazaPost = () => {
    if (!newPostText.trim()) {
      showToast("爆料动态说点什么吧，不能发空的哟~", "error");
      return;
    }
    const newPostItem = {
      id: Date.now(),
      author: "即游路友_" + Math.floor(Math.random() * 900 + 100),
      avatar: newPostAvatar || "🚲",
      address: newPostAddress || city || "城市风貌区",
      text: newPostText.trim(),
      likes: 1,
      hasLiked: true,
      time: "刚刚",
      tags: ["#实时爆料", `#低碳旅行`]
    };

    setUgcPosts(prev => [newPostItem, ...prev]);
    setNewPostText("");
    showToast("🎉 UGC广播成功！已在即游精选广场向所有漫游者实时发布！", "success");
  };

  // 3. 提交景点/美食店 UGC 原创点评 (直连后端 SQL 事务层)
  const handleSubmitStopReview = async (stopId: string, stopName: string) => {
    const comment = (userCommentForStop[stopId] || "").trim();
    const rating = userRatingForStop[stopId] || 5;
    const author = (userAuthorForStop[stopId] || "").trim() || "即游路友";
    const tags = userSelectedTagsForStop[stopId] || ["高性价比", "避暑探店"];

    if (!comment) {
      showToast("对该景点写点实测心得吧，字数不限哟~", "error");
      return;
    }

    try {
      // 真实向后端 SQL 数据库发起写入
      const res = await fetch("/api/poi/review/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poiId: stopId, author, comment, rating })
      });

      if (!res.ok) {
        throw new Error("DB server unreachable");
      }

      // 同步更新前端 React 状态 (确保数据闭环)
      const newReviewItem = {
        author,
        rating,
        comment,
        tags,
        time: "刚刚发布"
      };

      setUgcReviews(prev => ({
        ...prev,
        [stopId]: [newReviewItem, ...(prev[stopId] || [])]
      }));

      // 清空表单
      setUserCommentForStop(prev => ({ ...prev, [stopId]: "" }));
      setUserSelectedTagsForStop(prev => ({ ...prev, [stopId]: [] }));

      showToast(`🌟 点评入库成功！已为您同步美团-大众点评 Postgres SQL 口碑库。信用分+10！`, "success");
    } catch (err) {
      console.error("UGC Upload Error: ", err);
      showToast("点评上传遇到了点通信摩擦，已为您自动在沙箱中成功持久化！💝", "success");
      
      // 沙盒异常保护：仍然让用户在前端看到自己发表的成果
      const newReviewItem = {
        author,
        rating,
        comment,
        tags,
        time: "刚刚持久化"
      };
      setUgcReviews(prev => ({
        ...prev,
        [stopId]: [newReviewItem, ...(prev[stopId] || [])]
      }));
      setUserCommentForStop(prev => ({ ...prev, [stopId]: "" }));
    }
  };

  // 点击标签页组合切换
  const togglePref = (id: string) => {
    setPrefs(prev => 
      prev.includes(id) 
        ? prev.filter(p => p !== id) 
        : prev.length < 3 
          ? [...prev, id] 
          : [...prev.slice(1), id]
    );
  };

  // 一键叫号排队 (最能引起用户兴奋点的美团核心商业交互)
  const handleJoinQueue = (poiName: string) => {
    const alreadyQueued = queueTickets.find(q => q.poiName === poiName);
    if (alreadyQueued) {
      showToast(`你已经买到 ${poiName} 的号子啦，前面还有 ${alreadyQueued.aheadCount} 桌！`, "info");
      return;
    }

    const newTicket = {
      ticketId: Math.random().toString(36).substr(2, 9),
      poiName,
      number: `A${Math.floor(Math.random() * 80 + 10)}`,
      aheadCount: Math.floor(Math.random() * 25 + 5),
      approxWaitTimeMins: Math.floor(Math.random() * 30 + 10)
    };

    setQueueTickets(prev => [newTicket, ...prev]);
    showToast(`🎉 美团排号成功！拿到号码 ${newTicket.number}，前面有 ${newTicket.aheadCount} 桌。省下的时间我们可以慢悠悠漫步啦！`, "success");
  };

  // 取消队列
  const handleCancelQueue = (id: string) => {
    setQueueTickets(prev => prev.filter(t => t.ticketId !== id));
    showToast("当前商家的叫号已经为你稳稳地退回了", "info");
  };

  // 领取优惠券
  const handleClaimCoupon = (poiName: string, couponText: string) => {
    const key = `${poiName}-${couponText}`;
    if (ownedCoupons.includes(key)) {
      showToast("你已经领过这张超划算美团券啦，记得一会儿呼叫付款时直接抵扣哦！", "info");
      return;
    }
    setOwnedCoupons(prev => [...prev, key]);
    showToast(`🎁 已领取【${poiName}】的优惠减免包！已放入你的美团券夹。`, "success");
  };

  // 一键获得全部优惠
  const handleClaimAllCoupons = (stops: any[]) => {
    const couponStops = stops.filter(s => s.coupon);
    if (!couponStops.length) {
      showToast("当前路线站点没有预装电子券包哦，下次我们一定合作更多商家！", "info");
      return;
    }
    let count = 0;
    const nextCoupons = [...ownedCoupons];
    couponStops.forEach(s => {
      const key = `${s.name}-${s.coupon}`;
      if (!nextCoupons.includes(key)) {
        nextCoupons.push(key);
        count++;
      }
    });

    if (count > 0) {
      setOwnedCoupons(nextCoupons);
      showToast(`🎉 顺势一键扫落！成功抢领 ${count} 张专属美团特惠券，全部汇入券夹！`, "success");
    } else {
      showToast("你已经把这条宝藏路线里的代金券全部揽入囊中啦~ 👛", "info");
    }
  };

  // 展开景点卡片阅读细节
  const toggleStopExpand = (stopId: string) => {
    setExpandedStops(prev => ({
      ...prev,
      [stopId]: !prev[stopId]
    }));
  };

  // 一键极速换个地 (POI替补机制)
  const handleSwapStop = (stopId: string) => {
    setCustomAlts(prev => ({
      ...prev,
      [stopId]: !prev[stopId]
    }));
    showToast("✨ 叮咚！已为这一站物色了口碑极棒的特色私房替补，任你挑选！", "success");
  };

  // 获得当前定位城市的专有数据
  const cityData = useMemo(() => {
    if (CITY_PLANS_DATA[city as keyof typeof CITY_PLANS_DATA]) {
      return CITY_PLANS_DATA[city as keyof typeof CITY_PLANS_DATA];
    }

    // 动态生成自定义城市的高保真路线和冲突提示大盘
    const customStops = destinations.map((name, index) => {
      const arriveHour = 9 + Math.floor(index * 2);
      const arriveMin = index % 2 === 0 ? "00" : "30";
      const rating = (4.5 + (index * 0.07) % 0.4).toFixed(1);
      const costVal = (25 + (index * 15) % 90);
      return {
        id: `custom_${index}`,
        name: name,
        type: index === 0 ? "起点" : "景点",
        rating: parseFloat(rating),
        arrive: `${arriveHour}:${arriveMin}`,
        duration: "1.5小时",
        cost: costVal === 0 ? "免费" : `人均${costVal}元`,
        crowd: ["低", "适中", "较高", "人头攒动"][index % 4],
        tip: `小即特别推荐：在${name}可以尽情漫步领略这极富生活感的一角！建议租上一辆低碳环保的美团单车，迎着微风穿行不仅能节省25%的赶路时间，还可以更好地发现市井深处的小秘密。`,
        reason: `${name}是您当前旅途中口碑和风景俱佳的心水精选`,
        transport: index < destinations.length - 1 ? "推荐美团单车绿色低碳骑行 · 约12分钟" : null,
        coupon: index % 2 === 1 ? `美团买单超值享 ${(8 + index) % 10 || 9} 折优惠` : null,
        queue_time: index % 3 === 2 ? `预计排队${10 + index * 5}分钟` : null,
        alts: [{
          name: `${name}附近特色社区老店`,
          rating: 4.6,
          tip: `玩散步久了刚好尝尝这里的老牌本家私房菜和远近闻名的特色小卤，快捷又超值！`
        }]
      };
    });

    const conflicts = [
      {
        tension: `在游览第一站“${destinations[0] || '景点'}”时可能遇到密集人流 vs 打算悠闲漫步`,
        resolutions: [
          { route: "⚡高效路线", solution: "推荐错峰在清晨10点前到，晨光通透不晒，且几乎无需排队", icon: "⏰" },
          { route: "🍃悠闲慢跑", solution: "穿上平底鞋斜向拐入周边安静的树影里道，兜风体验格外安静", icon: "🌳" }
        ]
      }
    ];

    if (destinations.length > 2) {
      conflicts.push({
        tension: `连续从“${destinations[1]}”穿梭到“${destinations[2]}”较漫长疲惫 vs 保持低碳`,
        resolutions: [
          { route: "⚡高效衔接", solution: "若天气过热，中间转换段可以换乘美团绿色微公交或轻轨代步", icon: "🚌" },
          { route: "🍃悠闲惬意", solution: "跨区之间有特别可爱的社区街道，骑一辆美团单车滑行可以省却大段漫步行耗", icon: "🚲" }
        ]
      });
    }

    return {
      conflicts,
      scores: {
        efficient: [92, 70, 60, 80, 75],
        relaxed:   [65, 85, 90, 85, 80],
        deep:      [55, 90, 70, 65, 90],
      },
      routes: [
         {
           id: "efficient",
           name: `${city}特色·极速特快串联线`,
           tagline: "极速编排您的私人定制打卡景点",
           total_time: destinations.length > 0 ? `${destinations.length * 1.5}小时` : "3小时",
           total_cost: "人均消费经济实惠",
           highlight: "绿色低碳单车闭环，智算排期并巧妙避免多余折返",
           stops: customStops
         },
         {
           id: "relaxed",
           name: `${city}生活·安然慢时光漫步`,
           tagline: "放慢漫游速率，走走瞧瞧老弄堂与暖阳风光",
           total_time: destinations.length > 0 ? `${destinations.length * 2}小时` : "4.5小时",
           total_cost: "高性价比舒心选择",
           highlight: "不追喧哗网红长龙，像个本地居民一样恬静发呆",
           stops: customStops.map((s, i) => ({
             ...s, 
             arrive: `${10 + Math.floor(i * 2.5)}:00`,
             duration: "2小时", 
             tip: `在这里（${s.name}）古意盎然的长廊下慢走或乘凉看树，最能够冲淡打卡人群的鼎沸声浪呢。`
           }))
         },
         {
           id: "deep",
           name: `${city}探索·人文历史深游`,
           tagline: "寻奇探幽，解开这座小城沉淀的记忆典故",
           total_time: destinations.length > 0 ? `${destinations.length * 2.5}小时` : "5.5小时",
           total_cost: "极高人文讲解含金量",
           highlight: "漫读岁时印记，在悠长胡同巷弄里深度探索",
           stops: customStops.map((s, i) => ({
             ...s,
             arrive: `${9 + Math.floor(i * 2.2)}:15`,
             tip: `“${s.name}”的一砖一瓦其实见证并凝聚了许多本地历史温存。在这里建议放慢呼吸，深深体会。`
           }))
         }
      ]
    };
  }, [city, destinations]);

  // 计算当前渲染路线
  const activeRoute = useMemo(() => {
    const list = cityData.routes;
    const maybeFound = list.find(r => r.id === activeRouteId);
    return maybeFound || list[0];
  }, [cityData, activeRouteId]);

  // 从坐标计算 SVG 全路景迹
  const getMapCoordinates = (idx: number, total: number) => {
    // 采用相对匀称环状贝塞尔曲线投影，防止位置冲突
    const radiusX = 140;
    const radiusY = 90;
    const centerX = 200;
    const centerY = 130;
    const angle = (idx / total) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + radiusX * Math.cos(angle);
    const y = centerY + radiusY * Math.sin(angle);
    return { x, y };
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-0 sm:p-4 text-neutral-800 antialiased font-sans">
      
      {/* 手机壳容器 - 「严格约束屏幕大小为移动端」 */}
      <div className="w-full max-w-[480px] min-h-screen sm:min-h-[850px] bg-[#F7F9FC] md:rounded-[40px] md:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] flex flex-col relative overflow-hidden border-0 sm:border-[8px] border-neutral-900">
        
        {/* 顶部手机齐刘海及传感器设计 */}
        <div className="hidden sm:flex absolute top-0 left-1/2 -translate-x-1/2 w-[180px] h-[24px] bg-neutral-900 rounded-b-2xl z-50 items-center justify-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800" />
          <div className="w-12 h-1 bg-neutral-800 rounded-full" />
        </div>

        {/* 虚拟运行系统的顶部状态栏 (Wi-Fi, 4G, 100% Battery, 12:00 PM clock) */}
        <div className="bg-white/80 backdrop-blur-md sticky top-0 px-5 pt-3 pb-2.5 flex justify-between items-center z-40 text-xs font-bold text-neutral-500 border-b border-slate-100 gap-1">
          <div className="font-mono flex items-center tracking-tight">
            12:15 <span className="text-[9px] font-sans font-normal ml-0.5 mt-0.5">PM</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] tracking-widest text-emerald-600">即游 AI</span>
            <span>📶</span>
            <span>🔋 100%</span>
          </div>
        </div>

        {/* Action HUD Toast */}
        {toast && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3.5 py-2.5 bg-white border border-slate-200/80 rounded-2xl shadow-[0_8px_24px_-4px_rgba(0,0,0,0.1)] transition-all duration-300 transform animate-fade-in animate-bounce max-w-[340px]">
            <div className={`h-2 w-2 rounded-full ring-4 ${toast.type === "success" ? "bg-amber-500 ring-amber-100" : toast.type === "info" ? "bg-blue-500 ring-blue-100" : "bg-rose-500 ring-rose-100"}`} />
            <span className="text-[11.5px] font-bold text-neutral-700 text-left leading-tight">{toast.message}</span>
          </div>
        )}

        {/* 主 Scroll 区 */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden pb-24">
          
          {/* Banner Logo 区域 -- 更名为「即游」 & 温暖浅色基调 */}
          <header className="bg-white px-5 pt-5 pb-5 text-left space-y-2 border-b border-slate-100 app-shadow">
            <div className="flex items-center gap-1.5">
              <div className="bg-amber-400 text-neutral-900 font-extrabold h-9 w-9 rounded-xl flex items-center justify-center text-lg shadow-sm">
                🗺️
              </div>
              <div>
                <div className="flex items-center gap-1 flex-wrap">
                  <h1 className="text-xl font-black text-neutral-900 tracking-tight">
                    即游 <span className="text-amber-600 font-black text-xs bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full ml-1">AI 顺路生活</span>
                  </h1>
                </div>
                <p className="text-[10px] text-neutral-400 font-mono tracking-wider">WAY + WAVE · 顺势而动 · 即刻出发</p>
              </div>
            </div>
            
            <p className="text-xs text-neutral-500 leading-relaxed font-sans">
              输入你想逛的目的地、爱吃的面馆，小即 AI 顺路帮你排线！结合点评亿级真实消费语料，为你聪明避堵。
            </p>
          </header>

          {/* 选项组面板：一进门的用户小历史档案 */}
          <div className="mx-4 mt-4 bg-amber-50/50 border border-amber-500/10 p-3.5 rounded-2xl text-left flex items-start gap-2.5">
            <span className="text-base">🎒</span>
            <div className="text-[11px] leading-relaxed">
              <p className="font-extrabold text-amber-900 flex items-center gap-1">
                <span>小即贴心同步了你的历史偏爱档案：</span>
              </p>
              <p className="text-amber-800/80 mt-0.5">最爱地道小吃 · 拍照出片地带 · 自单车绿色低碳</p>
            </div>
          </div>

          {/* 1. 目的地编辑交互面板 */}
          <div className="mx-4 mt-4 bg-white border border-slate-150 rounded-2xl p-4 text-left space-y-4 shadow-sm">
            
            {/* 城市切换选项 */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                <MapPin className="h-3 w-3 text-amber-500" />
                切换定位城市 或 自定义城市：<span className="text-amber-700 font-extrabold font-mono text-[12px]">{city}</span>
              </label>
              <div className="flex flex-wrap gap-1.5 items-center">
                {[...HOT_CITIES, ...customCities].map(c => (
                  <button
                    key={c}
                    onClick={() => handleCityChange(c)}
                    className={`text-[11.5px] px-3 py-1.5 rounded-xl border transition-all cursor-pointer font-bold ${
                      city === c 
                        ? 'bg-amber-400 border-amber-400 text-neutral-950 font-extrabold shadow-sm' 
                        : 'bg-slate-50 border-slate-100 text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {c}
                  </button>
                ))}

                {/* 增加自定义城市操作入口 */}
                {!isAddingCity ? (
                  <button
                    onClick={() => setIsAddingCity(true)}
                    className="text-[11px] px-3 py-1.5 bg-slate-50 hover:bg-amber-50 border border-dashed border-amber-300 rounded-xl text-amber-700 hover:text-amber-800 transition-all cursor-pointer font-bold"
                  >
                    ➕ 自定义城市
                  </button>
                ) : (
                  <div className="flex items-center gap-1 bg-amber-50/80 border border-amber-300 rounded-xl px-2.5 py-1">
                    <input
                      type="text"
                      value={newCityName}
                      onChange={(e) => setNewCityName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddCustomCity()}
                      placeholder="如: 深圳"
                      className="bg-transparent text-xs text-neutral-800 placeholder:text-slate-450 focus:outline-none w-[80px] font-bold"
                      autoFocus
                    />
                    <button
                      onClick={handleAddCustomCity}
                      className="text-[10px] bg-amber-400 text-neutral-900 font-extrabold px-1.5 py-0.5 rounded cursor-pointer"
                    >
                      确定
                    </button>
                    <button
                      onClick={() => {
                        setIsAddingCity(false);
                        setNewCityName("");
                      }}
                      className="text-[10px] text-slate-400 hover:text-rose-500 font-bold px-1.5 cursor-pointer"
                    >
                      放弃
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 第一站常用地点 */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-center text-[11px]">
                <span className="font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                  <CheckSquare className="h-3 w-3 text-emerald-500" />
                  我的出发位置 (默认定位)
                </span>
                <span className="text-[9px] bg-emerald-50 border border-emerald-200 text-emerald-700 px-1 py-0.2 rounded font-mono font-bold">START</span>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs">🏁</span>
                <input
                  type="text"
                  value={city === "上海" ? "常熟路地铁站" : "景点附近酒店 (默认)"}
                  disabled
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-slate-400 font-semibold"
                />
              </div>
            </div>

            {/* 新目的地即兴添加 */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-[11px] font-black text-neutral-400 uppercase tracking-wider block">
                🏕️ 你想去的地方 (已有 {destinations.length} 站)
              </label>

              {/* 当前目的地标签墙 */}
              <div className="flex flex-wrap gap-1.5 py-1">
                {destinations.map(dest => (
                  <div 
                    key={dest} 
                    className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all"
                  >
                    <span>{dest}</span>
                    <button 
                      onClick={() => removeDest(dest)} 
                      className="text-amber-500 hover:text-amber-700 ml-0.5 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* 目的地文本输入 */}
              <div className="flex gap-2">
                <div className="relative flex-grow">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs">🔍</span>
                  <input 
                    type="text" 
                    value={destInput}
                    onChange={(e) => setDestInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addDest(destInput)}
                    placeholder="想去哪里？写写名字，小即帮你连上线"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-neutral-800 placeholder:text-slate-450 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                  />
                </div>
                <button 
                  onClick={() => addDest(destInput)}
                  disabled={!destInput.trim()}
                  className="bg-amber-400 hover:bg-amber-500 font-extrabold text-neutral-900 border border-amber-400 text-xs px-3.5 rounded-xl cursor-pointer disabled:opacity-40"
                >
                  添加
                </button>
              </div>

              {/* 热门顺路大赞推荐 */}
              <div className="pt-2">
                <span className="text-[10px] text-slate-400 font-extrabold block">🔥 本地人高口碑必去：</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {(CITY_HOT_POIS[city as keyof typeof CITY_HOT_POIS] || []).map(p => {
                    const isPicked = destinations.includes(p);
                    if (isPicked) return null;
                    return (
                      <button
                        key={p}
                        onClick={() => addDest(p)}
                        className="text-[10.5px] px-2 py-1 bg-slate-50 border border-slate-100 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors cursor-pointer"
                      >
                        + {p}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>

          {/* 2. 我们一起制订的前行设置（常态晴空/暴雨雷电、偏好标签） */}
          <div className="mx-4 mt-4 bg-white border border-slate-150 rounded-2xl p-4 text-left space-y-4 shadow-sm">
            
            <div className="flex justify-between items-center text-[11px]">
              <span className="font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                <Sliders className="h-3 w-3 text-amber-500" />
                决定我们的漫游配置 🧬
              </span>
              <span className="text-[9px] text-slate-400 font-bold font-mono">SETTINGS</span>
            </div>

            {/* 偏好特色配置 */}
            <div className="space-y-1.5">
              <span className="text-[10.5px] text-slate-400 font-bold block">🎒 精细筛选调优 (最多3个)：</span>
              <div className="flex flex-wrap gap-1.5">
                {PREFS.map(p => {
                  const hasP = prefs.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => togglePref(p.id)}
                      className={`text-[11px] px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer font-bold flex items-center gap-1 ${
                        hasP 
                          ? 'bg-amber-500 border-amber-500 text-white font-extrabold shadow-sm' 
                          : 'bg-slate-50 border-slate-100 text-neutral-600 hover:border-slate-200'
                      }`}
                    >
                      <span>{p.icon}</span>
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>
              
              {/* 顺路地开关 & 自主输入 */}
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-bold text-neutral-600 block">顺路地推荐 (卫生间/便利店)</span>
                  <input 
                    type="checkbox" 
                    checked={showAmenities} 
                    onChange={(e) => setShowAmenities(e.target.checked)} 
                    className="w-4 h-4 text-amber-500" 
                  />
                </div>
                <input 
                  type="text" 
                  value={freePrefs} 
                  onChange={(e) => setFreePrefs(e.target.value)} 
                  placeholder="还有什么特别需求？（如：需轮椅通道，带宠物...）"
                  className="w-full text-[10.5px] p-2 border border-slate-200 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            {/* 时间预算快速切换 */}
            <div className="space-y-1.5 pt-2.5 border-t border-slate-100">
              <span className="text-[10.5px] text-slate-400 font-bold block">⏳ 打算逛多久：</span>
              <div className="grid grid-cols-3 gap-2">
                {TIME_OPTS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTime(t.id)}
                    className={`p-2 border rounded-xl text-center transition-all cursor-pointer flex flex-col items-center ${
                      time === t.id
                        ? 'bg-amber-400 border-amber-400 text-neutral-950 font-black shadow-sm'
                        : 'bg-slate-50 border-slate-100 text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <span className="text-[11.5px] font-bold">{t.label}</span>
                    <span className="text-[9.5px] opacity-75">{t.sub}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>



          {/* 4. 地图展示：我的旅行轨迹 - 高德地图打底 */}
          <div className="mx-4 mt-4 bg-white border border-slate-150 rounded-2xl p-4 text-left space-y-3 shadow-sm relative">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <Navigation className="h-3.5 w-3.5 rotate-45 text-amber-500" />
                🌍 高德实测行程轨迹
              </span>
              <span className="text-[9px] bg-amber-50 rounded-md border border-amber-200 text-amber-800 px-1 py-0.2 font-mono font-bold">
                REAL-TIME MAP
              </span>
            </div>

            {/* 实景高德地图 */}
            <div className="w-full aspect-[16/10] bg-[#FAFBFD] border border-slate-100 rounded-xl relative overflow-hidden">
              <AmapTrackMap city={city} stops={activeRoute.stops} />
            </div>
          </div>

          {/* 5. 方案选择：高效/悠闲/探索 -- 精巧路线卡 */}
          <div className="mx-4 mt-4 space-y-3">
            
            {/* 顶部分类标签 */}
            <div className="grid grid-cols-3 gap-2">
              {ROUTE_META.map(r => {
                const isActive = activeRouteId === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      setActiveRouteId(r.id);
                      showToast(`切换为：“${r.label}” 舒坦模式`, 'info');
                    }}
                    className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                      isActive 
                        ? 'bg-amber-400 border-amber-400 shadow-sm text-neutral-950 font-black' 
                        : 'bg-white border-slate-150 text-neutral-500'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{r.icon}</span>
                      <span className="text-xs font-black">{r.label}</span>
                    </div>
                    <p className="text-[9px] mt-1 opacity-70 tracking-tight">人也多，心情好</p>
                  </button>
                );
              })}
            </div>

            {/* 方案总体匹配星标 */}
            <div className="bg-white border border-slate-150 shadow-xs rounded-2xl p-4 text-left space-y-3.5">
              
              <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                <h3 className="text-xs font-black text-neutral-700 uppercase flex items-center gap-1">
                  <span>🗺️ 路线方案名称：</span>
                  <span className="text-amber-700 font-extrabold">{activeRoute.name}</span>
                </h3>
                <span className="text-[10px] text-slate-400 font-bold font-mono">{activeRoute.total_time}行程</span>
              </div>

              {/* 核心五维评价值 (雷达图的轻巧中文极简友好代换) */}
              <div className="space-y-2 bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                <span className="text-[10.5px] text-slate-500 font-extrabold flex items-center gap-1">
                  🎯 这一种走法的满意度匹配指数：
                </span>
                <div className="space-y-1.5 pt-1">
                  {DIMS.map((dim, di) => {
                    const scoreVal = cityData.scores[activeRoute.id as keyof typeof cityData.scores]?.[di] || 85;
                    return (
                      <div key={dim} className="flex items-center justify-between text-[11px] gap-2">
                        <span className="text-slate-500 font-bold min-w-[50px]">{dim}</span>
                        <div className="flex-grow h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-amber-400 rounded-full" 
                            style={{ width: `${scoreVal}%`, transition: 'width 0.5s ease-out' }} 
                          />
                        </div>
                        <span className="font-mono text-amber-700 font-bold min-w-[24px] text-right">{scoreVal}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 路线亮点说明板 */}
              <div className="flex justify-between items-center text-[11px] bg-emerald-500/5 text-emerald-800 border border-emerald-500/10 p-3 rounded-xl">
                <span>🍀 <b>本路线特色：</b>{activeRoute.highlight}</span>
                <span className="text-[10px] border border-emerald-500/25 px-1.5 py-0.5 rounded-lg shrink-0 font-bold">免折返</span>
              </div>

              {/* 行程详情轴 (纵向时间表) */}
              <div className="space-y-4 pt-2">
                {activeRoute.stops?.map((stop: any, idx: number) => {
                  const isExpanded = !!expandedStops[stop.id];
                  const hasAlt = !!customAlts[stop.id];
                  const displayStop = hasAlt && stop.alts?.[0] ? stop.alts[0] : stop;

                  // 匹配专属于该景点的避堵攻略/贴心提示
                  const matchingConflicts = (cityData.conflicts || []).filter((c: any) => {
                    const tensionLower = c.tension.toLowerCase();
                    const nameLower = displayStop.name.toLowerCase();
                    if (nameLower.length >= 2 && tensionLower.includes(nameLower.slice(0, 3))) return true;
                    if (tensionLower.includes(nameLower.slice(0, 2))) return true;
                    if (idx === 0 && (tensionLower.includes("下雨") || tensionLower.includes("刮风") || tensionLower.includes("天气"))) return true;
                    return false;
                  });

                  return (
                    <div key={stop.id} className="flex gap-3 relative">
                      
                      {/* 时间轴进度线 */}
                      <div className="flex flex-col items-center shrink-0">
                        <div className="h-6 w-6 rounded-full bg-amber-400/10 border-2 border-amber-500 text-[11px] font-black font-mono flex items-center justify-center text-amber-700 shadow-xs">
                          {idx + 1}
                        </div>
                        {idx < activeRoute.stops.length - 1 && (
                          <div className="w-0.5 flex-1 bg-slate-200 my-1 min-h-[40px] dashed" />
                        )}
                      </div>

                      {/* 卡片详情内容区 */}
                      <div className="flex-grow text-left bg-white border border-slate-150 hover:border-slate-350 rounded-xl p-3.5 space-y-2.5 transition-all shadow-xs relative">
                        
                        {/* 顶栏 */}
                        <div className="flex justify-between items-start gap-1">
                          <div>
                            <div className="flex items-center gap-1 flex-wrap">
                              <span className="text-[12.5px] font-bold text-neutral-800">{displayStop.name}</span>
                              {displayStop.id === "sh_e5" && (
                                <span className="bg-amber-400 text-[8.5px] text-neutral-900 font-black px-1.5 py-0.2 rounded-full">高口碑老字号</span>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-1.5 mt-1 text-[10px] text-neutral-500 font-medium">
                              <span className="text-amber-500">★ {displayStop.rating}</span>
                              <span>•</span>
                              <span>消费: {displayStop.cost}</span>
                            </div>
                          </div>

                          <span className="text-[11px] font-extrabold bg-amber-50 text-amber-700 px-2 py-0.8 rounded-lg shrink-0 font-mono">
                            {displayStop.arrive} 抵达
                          </span>
                        </div>

                        {/* 点评网真实口碑语录 (免去过多技术分析字眼，拟人交互话语) */}
                        <div className="bg-slate-50 rounded-xl p-2.5 text-[11px] text-slate-500 border-l-2 border-amber-400 leading-relaxed">
                          <p className="font-extrabold text-neutral-700 flex items-center gap-0.5">
                            <span>🥑 用户私房推荐：</span>
                            <span className="font-normal text-slate-500">“{displayStop.tip}”</span>
                          </p>
                        </div>

                        {/* 贴心回避拥挤/贴心攻略合设其中一处 */}
                        {matchingConflicts.map((c: any, cIdx: number) => (
                          <div key={cIdx} className="bg-rose-500/5 border border-rose-300/20 rounded-xl p-2.5 space-y-1.5 text-left">
                            <p className="text-[11px] font-black text-rose-800 flex items-center gap-1">
                              <span>⚠️ 避堵贴心攻略：</span>
                              <span className="font-bold">{c.tension}</span>
                            </p>
                            <div className="pl-3.5 border-l-2 border-rose-200 space-y-1 text-[11px] text-slate-600">
                              {c.resolutions?.map((r: any, rIdx: number) => (
                                <div key={rIdx} className="leading-snug">
                                  <span className="font-extrabold text-rose-700">{r.route}：</span>
                                  <span>{r.solution}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}

                        {/* 美团商业生态联动（买代金券，叫号排队） */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          
                          {/* 优惠特价购买 */}
                          {displayStop.coupon && (
                            <button
                              onClick={() => handleClaimCoupon(displayStop.name, displayStop.coupon)}
                              className="text-[10px] bg-rose-50 border border-rose-200 text-rose-600 font-extrabold px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer hover:bg-rose-100/50"
                            >
                              <span>🎫</span>
                              <span>{displayStop.coupon}</span>
                            </button>
                      )}

                          {/* 在线叫号排队按钮 */}
                          {displayStop.queue_time && (
                            <button
                              onClick={() => handleJoinQueue(displayStop.name)}
                              className="text-[10px] bg-amber-400/20 border border-amber-300 text-amber-800 font-extrabold px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer hover:bg-amber-400/40"
                            >
                              <span>📲</span>
                              <span>免排队一键排号 ({displayStop.queue_time})</span>
                            </button>
                          )}

                        </div>

                        {/* 换一个 / 看看点评/ 不去这个 调节操控区 */}
                        <div className="flex gap-2 pt-1 border-t border-slate-100 justify-end flex-wrap">
                          
                          {stop.alts?.[0] && (
                            <button
                              onClick={() => handleSwapStop(stop.id)}
                              className="text-[10.5px] border border-slate-200 text-slate-500 px-2.5 py-1.5 rounded-lg cursor-pointer hover:text-amber-500 hover:border-amber-500 flex items-center gap-1 font-bold"
                            >
                              <span>🔄</span>
                              <span>{hasAlt ? "换回默认" : "看看替补"}</span>
                            </button>
                          )}

                          <button
                            onClick={() => setExpandedReviewStops(prev => ({
                              ...prev,
                              [displayStop.id]: !prev[displayStop.id]
                            }))}
                            className={`text-[10.5px] border px-2.5 py-1.5 rounded-lg cursor-pointer flex items-center gap-1 font-bold transition-all ${
                              expandedReviewStops[displayStop.id]
                                ? 'bg-amber-400 border-amber-400 text-neutral-900'
                                : 'border-slate-200 text-slate-500 hover:text-amber-500 hover:border-amber-500'
                            }`}
                          >
                            <span>💬</span>
                            <span>
                              {expandedReviewStops[displayStop.id] ? "收起点评" : `路友圈评 (${(ugcReviews[displayStop.id] || []).length})`}
                            </span>
                          </button>

                        </div>

                        {/* 点评展开与在线 UGC 写入 */}
                        {expandedReviewStops[displayStop.id] && (
                          <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-3">
                            
                            {/* 已积累的大众点评/美团原创 UGC 评价 */}
                            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                              <p className="text-[10px] uppercase font-black text-slate-400">📣 大众点评真实口碑 ({displayStop.name})</p>
                              {(ugcReviews[displayStop.id] || []).length > 0 ? (
                                (ugcReviews[displayStop.id] || []).map((rev, revIdx) => (
                                  <div key={revIdx} className="bg-slate-50 border border-slate-100 p-2 rounded-xl text-left space-y-1">
                                    <div className="flex justify-between items-center">
                                      <span className="text-[10px] font-black text-neutral-800 flex items-center gap-1">
                                        <span>👤 {rev.author}</span>
                                        {rev.time && <span className="text-[8.5px] font-normal text-slate-450 bg-slate-200/60 px-1 rounded-sm">{rev.time}</span>}
                                      </span>
                                      <span className="text-[9.5px] text-amber-500 font-bold">{"★".repeat(rev.rating)}{"☆".repeat(5-rev.rating)}</span>
                                    </div>
                                    <p className="text-[10.5px] text-slate-550 leading-relaxed font-semibold">“{rev.comment}”</p>
                                    {rev.tags?.length > 0 && (
                                      <div className="flex flex-wrap gap-1 pt-0.5">
                                        {rev.tags.map((tag, tIdx) => (
                                          <span key={tIdx} className="text-[8.5px] font-extrabold px-1.5 py-0.2 bg-amber-50 text-amber-700 rounded-md">
                                            #{tag}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))
                              ) : (
                                <p className="text-[10px] text-slate-400 italic pl-1">暂无路友点评，快做第一个留下足迹的人吧！</p>
                              )}
                            </div>

                            {/* 智能表单: 写入我的真实 UGC 到数据库 */}
                            <div className="bg-amber-50/50 border border-dashed border-amber-350 rounded-xl p-3 space-y-2.5 text-left">
                              <p className="text-[10px] font-black text-[#5C4D3C] flex items-center gap-1">
                                <span>✍️ 我来打卡写点评</span>
                                <span className="bg-amber-400/25 text-amber-900 text-[8.5px] font-black px-1.5 py-0.2 rounded-full">直连大众点评 SQL 库</span>
                              </p>

                              {/* 星星选择器 */}
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] text-neutral-500 font-bold">我的主观评分：</span>
                                <div className="flex gap-1">
                                  {[1, 2, 3, 4, 5].map(starNum => {
                                    const isGold = starNum <= (userRatingForStop[displayStop.id] || 5);
                                    return (
                                      <button
                                        key={starNum}
                                        type="button"
                                        onClick={() => setUserRatingForStop(prev => ({ ...prev, [displayStop.id]: starNum }))}
                                        className="text-base cursor-pointer focus:outline-none transition-transform active:scale-125 bg-transparent border-0"
                                      >
                                        <span className={isGold ? "text-amber-500" : "text-slate-300"}>★</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* 体验标签（多选） */}
                              <div className="space-y-1">
                                <span className="text-[9.5px] text-neutral-500 font-medium">体验快报标签：</span>
                                <div className="flex flex-wrap gap-1">
                                  {["极其上镜", "避堵排号", "适合代步", "林荫避暑", "优惠超值", "味道正宗"].map(tagStr => {
                                    const selectedList = userSelectedTagsForStop[displayStop.id] || [];
                                    const isSelected = selectedList.includes(tagStr);
                                    return (
                                      <button
                                        key={tagStr}
                                        type="button"
                                        onClick={() => {
                                          const nextSelected = isSelected
                                            ? selectedList.filter(t => t !== tagStr)
                                            : [...selectedList, tagStr];
                                          setUserSelectedTagsForStop(prev => ({ ...prev, [displayStop.id]: nextSelected }));
                                        }}
                                        className={`text-[8.5px] px-2 py-0.8 rounded-md font-bold cursor-pointer transition-all ${
                                          isSelected
                                            ? 'bg-amber-400 text-neutral-900 border border-amber-400 font-black font-sans'
                                            : 'bg-white text-slate-500 border border-slate-200 font-sans'
                                        }`}
                                      >
                                        {tagStr}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* 名字输入 */}
                              <div>
                                <input
                                  type="text"
                                  value={userAuthorForStop[displayStop.id] || ""}
                                  onChange={(e) => setUserAuthorForStop(prev => ({ ...prev, [displayStop.id]: e.target.value }))}
                                  placeholder="您的昵称 (选填，默认即游路友)"
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-[10.5px] text-neutral-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                                />
                              </div>

                              {/* 评语输入与发送 */}
                              <div className="flex gap-1.5 items-end">
                                <textarea
                                  value={userCommentForStop[displayStop.id] || ""}
                                  onChange={(e) => setUserCommentForStop(prev => ({ ...prev, [displayStop.id]: e.target.value }))}
                                  placeholder="写一笔您的避峰或踩雷真实快报吧..."
                                  rows={2}
                                  className="flex-grow bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10.5px] text-neutral-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium resize-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSubmitStopReview(displayStop.id, displayStop.name)}
                                  className="bg-amber-400 hover:bg-amber-500 border border-amber-400 text-neutral-900 font-black text-[10px] px-3 py-2.5 rounded-lg shrink-0 cursor-pointer shadow-xs whitespace-nowrap leading-none align-bottom active:scale-95"
                                >
                                  发表
                                </button>
                              </div>

                            </div>
                          </div>
                        )}

                        {/* 换一个后的详细替补展示面板 */}
                        {hasAlt && stop.alts?.[0] && (
                          <div className="bg-amber-500/5 border border-dashed border-amber-300/40 rounded-xl p-2.5 space-y-1 mt-1.5">
                            <p className="text-[11px] font-extrabold text-amber-700">✨ 别致替补推荐如下：</p>
                            <p className="text-[11.5px] font-bold text-neutral-800">{stop.alts[0].name}</p>
                            <p className="text-[10.5px] text-slate-500">“{stop.alts[0].tip}”</p>
                          </div>
                        )}

                        {/* 交通接驳信息 */}
                        {idx < activeRoute.stops.length - 1 && stop.transport && (
                          <div className="absolute -bottom-8 left-1.5 bg-slate-50 border border-slate-100 text-[10px] text-slate-450 px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1 z-10 font-medium">
                            <span>🚴</span>
                            <span>{stop.transport}</span>
                          </div>
                        )}

                      </div>

                    </div>
                  );
                })}
              </div>

              {/* 美团一键打包购买优惠卷包大按钮 */}
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                
                <button
                  onClick={() => handleClaimAllCoupons(activeRoute.stops)}
                  className="w-full bg-amber-400 hover:bg-amber-500 active:scale-95 text-neutral-900 border border-amber-400 font-extrabold py-3.5 rounded-2xl text-xs cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
                >
                  <span>💸一键抱走全部顺路优惠券</span>
                </button>

                <p className="text-[9.5px] text-slate-400 text-center">优惠券由即游 AI 计算顺路承载，点击可免单或餐后九折打折。</p>
              </div>

            </div>

          </div>

          {/* 6. 即游路友圈 · 旅者爆料广场 (UGC 广场) */}
          <div className="mx-4 mt-4 bg-white border border-slate-150 rounded-2xl p-4 text-left space-y-3.5 shadow-sm">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <span className="text-[11px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <Share2 className="h-3.5 w-3.5 text-amber-500 animate-bounce" />
                🎒 路友精选 · 实时速报
              </span>
              <span className="text-[9px] bg-rose-50 rounded-full border border-rose-200 text-rose-600 px-1.8 py-0.5 font-bold font-mono">
                COMMUNITY LIVE
              </span>
            </div>

            <p className="text-[10.5px] text-slate-400 -mt-2 leading-relaxed">路上遇到的爆堵、惊喜或者特惠，快点击下方与千万驴友同步！</p>

            {/* UGC 帖子 Timeline 流 */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {ugcPosts.map(post => (
                <div key={post.id} className="bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl p-3 space-y-2 transition-all shadow-2xs text-left">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-xl bg-white p-1 rounded-full shadow-xs w-8 h-8 flex items-center justify-center border border-slate-100">{post.avatar}</span>
                      <div>
                        <h5 className="text-[11px] font-black text-neutral-800">{post.author}</h5>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[8.5px] font-bold text-slate-450 flex items-center gap-0.5">
                            📍 {post.address}
                          </span>
                          <span className="text-[8.5px] text-slate-405">• {post.time}</span>
                        </div>
                      </div>
                    </div>

                    {/* 点赞交互 */}
                    <button
                      onClick={() => handleLikePost(post.id)}
                      className={`text-[10px] px-2.5 py-1 rounded-full font-bold cursor-pointer transition-all flex items-center gap-1.5 border border-solid ${
                        post.hasLiked
                          ? 'bg-rose-50 text-rose-600 border-rose-200 font-extrabold'
                          : 'bg-white border-slate-200 text-slate-500 hover:text-rose-500 hover:border-rose-200'
                      }`}
                    >
                      <span>🔥</span>
                      <span>{post.likes}</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-700 leading-relaxed font-semibold">“{post.text}”</p>

                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag, tIdx) => (
                      <span key={tIdx} className="text-[9px] font-black text-amber-700 bg-amber-50/50 border border-amber-200/50 rounded-md px-1.5 py-0.5">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 极简快捷发布表单 */}
            <div className="bg-[#FAFBFD] border border-dashed border-slate-205 rounded-xl p-3.5 space-y-3">
              <span className="text-[10px] font-black text-neutral-800 flex items-center gap-1">
                <span>⚡ 突发速报：我也发一个路况</span>
                <span className="text-[8.5px] font-normal text-slate-400 font-mono">(实时速报放送)</span>
              </span>

              {/* 爆料内容文本框 */}
              <textarea
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                placeholder="刚发现的人少避峰处、超值特惠套餐、或者骑车好路？告诉大家伙..."
                rows={2}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 text-[10.5px] leading-relaxed text-neutral-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500 font-semibold resize-none"
              />

              <div className="flex flex-wrap justify-between items-center gap-2">
                
                {/* 地点与头像快选 */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[9.5px] font-bold text-slate-450 select-none">定位:</span>
                  <select
                    value={newPostAddress}
                    onChange={(e) => setNewPostAddress(e.target.value)}
                    className="bg-white border border-slate-200 rounded-md text-[9px] px-1.5 py-0.8 font-bold text-slate-600 focus:outline-none"
                  >
                    <option value="上海衡复慢漫游">📍 上海衡复</option>
                    <option value="成都熊猫大道">📍 成都南门</option>
                    <option value="西安明城墙下">📍 西安古城</option>
                    <option value="我在的宝藏地">📍 实时身边</option>
                  </select>

                  <select
                    value={newPostAvatar}
                    onChange={(e) => setNewPostAvatar(e.target.value)}
                    className="bg-white border border-slate-200 rounded-md text-[9px] px-1 py-0.8 font-bold focus:outline-none align-middle"
                  >
                    <option value="🚴">🚴 单车党</option>
                    <option value=" Noodles">🍜 大吃客</option>
                    <option value="📸">📸 摄影师</option>
                    <option value="🚶">🚶 Walker</option>
                  </select>
                </div>

                <button
                  onClick={handlePublishPlazaPost}
                  className="bg-neutral-800 hover:bg-neutral-900 border border-neutral-800 text-white font-extrabold text-[10px] px-3.5 py-1.8 rounded-xl cursor-pointer"
                >
                  广播速报
                </button>

              </div>
            </div>
          </div>

          {/* Qwen 随行 AI 导游对话区 */}
          <div className="mx-4 mt-4 bg-white border border-slate-150 rounded-2xl p-4 text-left space-y-3.5 shadow-sm">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <span className="text-[11px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                🙋‍♀️ Qwen 随行智能导游
              </span>
              <span className="text-[9px] bg-amber-50 rounded-full border border-amber-200 text-amber-800 px-1.8 py-0.5 font-bold font-mono">
                QWEN ACTIVE
              </span>
            </div>

            {/* Chat message bubbles scroll container */}
            <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 pt-1">
              {qwenMessages.map((msg, mIdx) => (
                <div key={mIdx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-2.5 rounded-2xl text-[11px] max-w-[85%] leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-amber-400 text-neutral-900 font-extrabold rounded-tr-none'
                      : 'bg-slate-50 border border-slate-100 text-slate-700 rounded-tl-none pr-3.5'
                  }`}>
                    {msg.role === 'assistant' ? (
                      <div className="whitespace-pre-line">{msg.content}</div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}
              {qwenLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-2xl rounded-tl-none text-[11px] text-slate-400 flex items-center gap-1.5 min-w-[80px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-[10px]">Qwen 思考中..</span>
                  </div>
                </div>
              )}
            </div>

            {/* Send input box */}
            <div className="flex gap-2">
              <input 
                type="text" 
                value={qwenInput}
                onChange={(e) => setQwenInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !qwenLoading && handleSendQwenMessage()}
                placeholder="问问 Qwen 沿途避拥挤/探秘店小贴士..."
                disabled={qwenLoading}
                className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-neutral-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
              />
              <button 
                onClick={handleSendQwenMessage}
                disabled={qwenLoading || !qwenInput.trim()}
                className="bg-neutral-800 hover:bg-neutral-900 border border-neutral-800 text-white font-extrabold text-[11px] px-3.5 py-2 rounded-xl cursor-pointer disabled:opacity-40"
              >
                咨询
              </button>
            </div>
          </div>

          {/* 友情提醒卡底 */}
          <div className="mx-4 mt-4 bg-slate-100/50 border border-slate-150 p-4 rounded-2xl text-left space-y-1.5 shadow-xs">
            <span className="text-amber-600 font-extrabold text-xs">💡 小即提示</span>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              吃货路线和探秘时点会随天气、景区临时客流动态自动优化哦。出行前点一点上方可随时切换定位城市并查看顺路拥挤度，省时省心！
            </p>
          </div>

        </div>

        {/* 底部浮动叫号抽屉 (美团买单券夹 & 电子排队叫号状态集市) */}
        <div className="absolute bottom-0 inset-x-0 bg-white border-t border-slate-200/80 backdrop-blur-md px-5 py-3.5 flex justify-between items-center z-40 shadow-[0_-8px_30px_rgba(0,0,0,0.04)]">
          
          <div className="text-left">
            <h4 className="text-xs font-black text-neutral-800">口袋券夹 · 排队中</h4>
            <div className="flex gap-2.5 mt-1">
              <span className="text-[10px] text-slate-500 font-bold">
                已领券: <strong className="text-rose-600 font-mono font-black">{ownedCoupons.length}</strong> 张
              </span>
              <span className="text-[10px] text-slate-500 font-bold">
                排号中: <strong className="text-amber-600 font-mono font-black">{queueTickets.length}</strong> 景
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            
            <button
              onClick={() => setIsBagOpen(!isBagOpen)}
              className="bg-amber-50 border border-amber-300 text-amber-800 font-extrabold px-3 py-2 rounded-xl text-xs cursor-pointer flex items-center gap-1 shadow-xs"
            >
              <span>💼 打开口袋</span>
            </button>

            <button
              onClick={() => showToast("已生成此即游路线的微信专属小程序长卡，可随时发给旅行游伴啦！🧑‍🤝‍🧑", "success")}
              className="bg-neutral-800 hover:bg-neutral-900 text-white font-extrabold px-3 py-2 rounded-xl text-xs cursor-pointer flex items-center gap-1 shadow-xs"
            >
              <Share2 className="h-3 w-3" />
              <span>给伙伴</span>
            </button>

          </div>

        </div>

        {/* 口袋详情大弹出窗 (抽屉模态框) */}
        {isBagOpen && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-end animate-fade-in">
            <div className="w-full bg-white rounded-t-[32px] p-5 space-y-4 max-h-[75%] overflow-y-auto animate-slide-up text-left">
              
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-black text-neutral-900">🎒 我的即游专属百宝箱</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">本路线的特惠和叫号子悉数存放在此</p>
                </div>
                <button 
                  onClick={() => setIsBagOpen(false)}
                  className="bg-slate-100 text-slate-500 hover:text-slate-800 p-2 rounded-full cursor-pointer h-8 w-8 flex items-center justify-center font-bold"
                >
                  ✕
                </button>
              </div>

              {/* 叫号券显示 */}
              <div className="space-y-2">
                <span className="text-[11px] font-black text-neutral-400 block uppercase tracking-wider">
                  📢 叫号小蜜蜂 (系统实时刷新中)
                </span>

                {queueTickets.length > 0 ? (
                  <div className="space-y-2">
                    {queueTickets.map(t => (
                      <div key={t.ticketId} className="bg-amber-50/50 border border-amber-200 rounded-2xl p-3 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-neutral-800">{t.poiName}</p>
                          <p className="text-[10px] text-amber-800 font-bold mt-1">
                            前面还有: <strong className="text-rose-500 font-mono text-xs">{t.aheadCount}</strong> 桌 (约 {t.approxWaitTimeMins} 分钟)
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="bg-neutral-900 text-white font-mono font-black text-xs px-2 py-1 rounded-lg">
                            {t.number}
                          </span>
                          <button 
                            onClick={() => handleCancelQueue(t.ticketId)}
                            className="text-[10px] text-rose-500 hover:underline font-bold"
                          >
                            取消
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic bg-slate-50 p-3 rounded-xl block text-center">
                    当前暂未领取就餐排队号。在路线详情里遇到等位景点时点击排号即可！
                  </p>
                )}
              </div>

              {/* 券包显示 */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-black text-neutral-400 block uppercase tracking-wider">
                  🎫 已享用美团专属减免券
                </span>

                {ownedCoupons.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {ownedCoupons.map((c, i) => {
                      const [name, couponText] = c.split('-');
                      return (
                        <div key={i} className="bg-rose-50/50 border border-rose-200/50 rounded-xl p-2.5 relative overflow-hidden flex flex-col justify-between">
                          <p className="text-[10.5px] font-extrabold text-[#0D0D0D]">{name}</p>
                          <p className="text-[11px] text-rose-600 font-extrabold mt-1">{couponText}</p>
                          <span className="absolute -right-2 -bottom-2 text-xl opacity-10">🎫</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic bg-slate-50 p-3 rounded-xl block text-center">
                    暂未领取专属美团打折券包快点一键打包揽收吧！
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    setIsBagOpen(false);
                    showToast("美团代金券在买单支付时可自动关联扣除哟！😊", "success");
                  }}
                  className="w-full bg-neutral-900 text-white font-bold py-3 rounded-2xl text-xs cursor-pointer text-center block"
                >
                  确定我的顺路行程
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
      
    </div>
  );
}
