/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { POIData } from '../src/types.js';

export const SHANGHAI_POIS: POIData[] = [
  {
    id: "sh-wukang-building",
    name: "武康大楼",
    category: "attraction",
    subCategory: "历史建筑",
    rating: 4.8,
    avgPrice: 0,
    crowdBusterRating: 3,
    waitMeals: 0,
    estimatedWaitMinutes: 0,
    location: { lat: 31.2015, lng: 121.4348 },
    introduction: "上海市淮海中路上的历史建筑，经典的船型外观，是人流密集和步行游览的打卡地标。",
    address: "徐汇区淮海中路1850号",
    ugcKeywords: ["适合拍照", "经典设计", "适宜步行"],
    reviews: [
      { author: "乘客A", comment: "路口适合拍照拍照，游览体验较为舒适。", rating: 5 },
      { author: "乘客B", comment: "游客较多，建议早晨前往避开高峰。", rating: 4 }
    ],
    carbonSavedKg: 0.8
  },
  {
    id: "sh-unclename-espresso",
    name: "Uncle No Name Espresso (武康路店)",
    category: "cafe",
    subCategory: "咖啡馆",
    rating: 4.7,
    avgPrice: 38,
    crowdBusterRating: 4,
    waitMeals: 3,
    estimatedWaitMinutes: 8,
    location: { lat: 31.2032, lng: 121.4362 },
    introduction: "提供意式咖啡与手冲咖啡，配有美团优惠券，用户可在此歇息。",
    address: "徐汇区武康路378号105室",
    ugcKeywords: ["意式浓缩", "树荫停靠", "美团优惠"],
    reviews: [
      { author: "顾客C", comment: "美式咖啡味道香浓，性价比均衡。", rating: 5 },
      { author: "顾客D", comment: "使用优惠券单笔节省10元，靠窗的位置很舒适。", rating: 5 }
    ],
    meituanCoupon: {
      id: "coupon-unc-1",
      title: "美团特惠·双人招牌咖啡套餐",
      originalPrice: 76,
      dealPrice: 56,
      countSold: "已售 1.2万+"
    },
    carbonSavedKg: 0.1
  },
  {
    id: "sh-laoshanghai-noodles",
    name: "老上海特色阳春面·本帮面馆",
    category: "food",
    subCategory: "本帮面食店",
    rating: 4.6,
    avgPrice: 42,
    crowdBusterRating: 2, 
    waitMeals: 28, 
    estimatedWaitMinutes: 45,
    location: { lat: 31.2051, lng: 121.4381 },
    introduction: "供应传统本帮面条，招牌包括大排面和油爆虾面，高峰期排队时间较长，提供美团在线排号服务。",
    address: "徐汇区安福路88号",
    ugcKeywords: ["特色本帮", "经典蟹粉", "排队避峰"],
    reviews: [
      { author: "顾客E", comment: "红烧大排分量大，汤底风味地道，需要耐心排队。", rating: 4 },
      { author: "顾客F", comment: "提前在美团上挂号，到店刚好对应叫号，省时省心。", rating: 5 }
    ],
    meituanCoupon: {
      id: "coupon-noodles-1",
      title: "美团特惠·大排面加焖肉套餐",
      originalPrice: 58,
      dealPrice: 38.8,
      countSold: "已售 8000+"
    },
    carbonSavedKg: 0.2
  },
  {
    id: "sh-taotaoju",
    name: "陶陶居酒家 (新天地店)",
    category: "food",
    subCategory: "粤菜餐厅",
    rating: 4.8,
    avgPrice: 155,
    crowdBusterRating: 1, 
    waitMeals: 52, 
    estimatedWaitMinutes: 75,
    location: { lat: 31.2185, lng: 121.4745 },
    introduction: "粤菜餐厅，招牌菜品有酥皮叉烧包。饭点人流排队过长，需提前排号或智能错峰前往。",
    address: "黄浦区太仓路181弄新天地北里",
    ugcKeywords: ["粤式点心", "虾饺精细", "需要排号"],
    reviews: [
      { author: "顾客G", comment: "点心味道地道。缺点是人流量非常大，排队久。", rating: 5 },
      { author: "顾客H", comment: "饭点排队时间较长，建议提前进行线上排号预约。", rating: 4 }
    ],
    meituanCoupon: {
      id: "coupon-taotaoju-1",
      title: "美团买单·100元代金券",
      originalPrice: 100,
      dealPrice: 88,
      countSold: "已售 5万+"
    },
    carbonSavedKg: 0.3
  },
  {
    id: "sh-xintiandi-shikumen",
    name: "新天地石库门建筑群",
    category: "attraction",
    subCategory: "历史街区",
    rating: 4.7,
    avgPrice: 0,
    crowdBusterRating: 5, 
    waitMeals: 0,
    estimatedWaitMinutes: 0,
    location: { lat: 31.2198, lng: 121.4758 },
    introduction: "传统石库门里弄改造而成的步行街区，包含商铺、咖啡馆、酒吧，是融合历史和商业的步道。",
    address: "黄浦区太仓路181弄",
    ugcKeywords: ["石库门", "夜间步行", "商铺便利"],
    reviews: [
      { author: "游客I", comment: "保存了弄堂围墙，适合晚间散步休憩。", rating: 5 },
      { author: "游客J", comment: "具有典型上海里弄特色，道路很平整，适宜游览。", rating: 4 }
    ],
    carbonSavedKg: 1.2
  },
  {
    id: "sh-bund-view",
    name: "万国建筑群与外滩观景台",
    category: "attraction",
    subCategory: "历史建筑与滨江道",
    rating: 4.9,
    avgPrice: 0,
    crowdBusterRating: 3, 
    waitMeals: 0,
    estimatedWaitMinutes: 0,
    location: { lat: 31.2397, lng: 121.4902 },
    introduction: "外滩步行观景道，隔黄浦江对望陆家嘴，适合步行运动、散步和观赏江景。",
    address: "黄浦区中山东一路",
    ugcKeywords: ["江景开阔", "标志建筑", "晨跑适宜"],
    reviews: [
      { author: "跑友K", comment: "大堤江风舒适，景观开阔，晨跑很好。", rating: 5 },
      { author: "游客L", comment: "江边夜色很美，人多时可以提前计算路线避开拥挤区域。", rating: 5 }
    ],
    carbonSavedKg: 1.5
  },
  {
    id: "sh-hepinfandian-jazz",
    name: "和平饭店·演艺酒吧",
    category: "entertainment",
    subCategory: "音乐演艺吧",
    rating: 4.7,
    avgPrice: 220,
    crowdBusterRating: 3,
    waitMeals: 8,
    estimatedWaitMinutes: 25,
    location: { lat: 31.2408, lng: 121.4885 },
    introduction: "古朴的历史演艺酒吧，老龄音乐家定期在此演奏经典曲目，保留传统的演艺模式和历史人文氛围。",
    address: "黄浦区南京东路20号和平饭店1楼",
    ugcKeywords: ["传统演艺", "复古曲目", "人文底蕴"],
    reviews: [
      { author: "听众M", comment: "现场管弦乐演奏沉稳，体验很充实。", rating: 5 },
      { author: "听众N", comment: "价格高但具有传统风味，是不错的文化体验场所。", rating: 5 }
    ],
    meituanCoupon: {
      id: "coupon-jazz-1",
      title: "美团尊享·单人无酒精饮品套餐",
      originalPrice: 260,
      dealPrice: 198,
      countSold: "已售 3000+"
    },
    carbonSavedKg: 0.1
  },
  {
    id: "sh-yuyuan-garden",
    name: "豫园古典园林",
    category: "attraction",
    subCategory: "江南园林",
    rating: 4.5,
    avgPrice: 40,
    crowdBusterRating: 4,
    waitMeals: 0,
    estimatedWaitMinutes: 0,
    location: { lat: 31.2272, lng: 121.4921 },
    introduction: "建于明代的江南私家园林，包含亭阁、游廊和假山，设计精细雅致。",
    address: "黄浦区豫园老街279号",
    ugcKeywords: ["中式园林", "亭台楼阁", "观赏假山"],
    reviews: [
      { author: "游客O", comment: "假山池塘设计很讲究，中式美学很突出。", rating: 5 },
      { author: "游客P", comment: "美团购票扫码即可进入，不用人工排队买票。", rating: 4 }
    ],
    meituanCoupon: {
      id: "coupon-yuyuan-1",
      title: "美团特惠·常规单人门票",
      originalPrice: 45,
      dealPrice: 38,
      countSold: "已售 3.5万+"
    },
    carbonSavedKg: 0.5
  },
  {
    id: "sh-lvbolang",
    name: "绿波廊酒楼与手工点心",
    category: "food",
    subCategory: "本帮点心店",
    rating: 4.7,
    avgPrice: 160,
    crowdBusterRating: 2,
    waitMeals: 35,
    estimatedWaitMinutes: 50,
    location: { lat: 31.2268, lng: 121.4915 },
    introduction: "位于九曲桥畔的老字号酒楼，特色菜品有手工眉毛酥及小笼包，美团提供专属点心套餐。",
    address: "黄浦区豫园老街115号",
    ugcKeywords: ["特色眉毛酥", "本帮小吃", "临江靠窗"],
    reviews: [
      { author: "顾客Q", comment: "二楼靠窗可以看九曲桥，小笼包味道咸甜适口。", rating: 5 },
      { author: "顾客R", comment: "美团团购套餐分量足够，能吃得很好也更划算。", rating: 4.8 }
    ],
    meituanCoupon: {
      id: "coupon-lvbo-1",
      title: "美团特惠·非遗手工点心双人套餐",
      originalPrice: 288,
      dealPrice: 208,
      countSold: "已售 4800+"
    },
    carbonSavedKg: 0.2
  },
  {
    id: "sh-tianzifang",
    name: "田子坊街区",
    category: "attraction",
    subCategory: "石库门文创街",
    rating: 4.3,
    avgPrice: 0,
    crowdBusterRating: 4,
    waitMeals: 0,
    estimatedWaitMinutes: 0,
    location: { lat: 31.2091, lng: 121.4688 },
    introduction: "石库门里弄改造而成的文创集市，小巷弄堂里包含大量设计商铺与咖啡店。",
    address: "黄浦区泰康路210弄",
    ugcKeywords: ["石库门弄堂", "文创集市", "手工艺品"],
    reviews: [
      { author: "游客S", comment: "错综复杂的里弄很有老上海感觉，小店里零零散散有很多手工作品。", rating: 4 },
      { author: "游客T", comment: "弄堂有些窄，周末人也多，建议低峰时间来逛。", rating: 4 }
    ],
    carbonSavedKg: 0.9
  },
  {
    id: "sh-fuxing-park",
    name: "复兴公园",
    category: "attraction",
    subCategory: "法式公园",
    rating: 4.6,
    avgPrice: 0,
    crowdBusterRating: 5,
    waitMeals: 0,
    estimatedWaitMinutes: 0,
    location: { lat: 31.2162, lng: 121.4655 },
    introduction: "始建于1909年的法式规则公园，园里种有悬铃木，并建有大草坪与花坛，中途步行累了可在此休息。",
    address: "黄浦区复兴中路516号",
    ugcKeywords: ["法式玫瑰园", "林荫散步", "闹中取静", "免费休息点"],
    reviews: [
      { author: "市民U", comment: "玫瑰花坛修剪得很有条理，长椅较多，适合坐下来休息聊天。", rating: 5 },
      { author: "游客V", comment: "树荫充足，是一处极佳的低碳生态公共休憩区。", rating: 5 }
    ],
    carbonSavedKg: 1.0
  },
  {
    id: "sh-meituan-bike-point",
    name: "美团单车绿色骑行借还点",
    category: "attraction",
    subCategory: "租赁单车站点",
    rating: 4.9,
    avgPrice: 3,
    crowdBusterRating: 5,
    waitMeals: 0,
    estimatedWaitMinutes: 0,
    location: { lat: 31.2155, lng: 121.4395 },
    introduction: "美团单车停放还车站点，通过低碳代步，减少尾气排放。",
    address: "徐汇区常熟路地铁站4号口旁",
    ugcKeywords: ["低碳骑行", "健康健身", "还车便利"],
    reviews: [
      { author: "用户W", comment: "经常用小黄车代步，免去塞车烦恼还多运动。", rating: 5 },
      { author: "用户X", comment: "白线内整齐摆放，扫码就能开锁，骑武康路非常方便。", rating: 5 }
    ],
    meituanCoupon: {
      id: "coupon-bike-1",
      title: "美团单车·30天免密不限次骑行月卡",
      originalPrice: 25,
      dealPrice: 8.8,
      countSold: "已售 20万+"
    },
    carbonSavedKg: 2.0
  }
];

// Helper to calculate haversine distance between coordinates
export function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

// Map real or mocked walk/bike durations
export function estimateDurationMins(distanceKm: number, mode: 'walk' | 'bike' | 'taxi' | 'subway'): number {
  switch (mode) {
    case 'walk': return Math.ceil(distanceKm * 15); // 15 mins per km
    case 'bike': return Math.ceil(distanceKm * 5);  // 5 mins per km
    case 'taxi': return Math.ceil(distanceKm * 3) + 5; // 3 mins per km + traffic wait
    case 'subway': return Math.ceil(distanceKm * 4) + 6; // subway travel + wait
    default: return Math.ceil(distanceKm * 10);
  }
}

export function estimateCost(distanceKm: number, mode: 'walk' | 'bike' | 'taxi' | 'subway'): number {
  switch (mode) {
    case 'walk': return 0;
    case 'bike': return 1.5; // Single bike cost
    case 'taxi': return Math.ceil(16 + distanceKm * 3); // Base fare + per km
    case 'subway': return distanceKm > 6 ? 4 : 3;
    default: return 0;
  }
}

export function estimateCarbonSaved(distanceKm: number, mode: 'walk' | 'bike' | 'taxi' | 'subway'): number {
  // Saved relative to taking a legacy taxi (approx 0.2 kg CO2 per km)
  switch (mode) {
    case 'walk': return parseFloat((distanceKm * 0.22).toFixed(2));
    case 'bike': return parseFloat((distanceKm * 0.20).toFixed(2));
    case 'subway': return parseFloat((distanceKm * 0.15).toFixed(2));
    case 'taxi': return 0;
    default: return 0;
  }
}
