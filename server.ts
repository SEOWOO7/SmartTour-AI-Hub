/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { 
  SHANGHAI_POIS, 
  getDistanceKm, 
  estimateDurationMins, 
  estimateCost, 
  estimateCarbonSaved 
} from "./server/mockData.js";
import { RoutePlan, RouteStep, RouteSegment, POIData, QueueTicket } from "./src/types.js";
import { DatabaseBridge } from "./server/db.js";

// Helper for file directories in ES Modules
const __dirname = path.dirname(new URL(import.meta.url).pathname);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Database Bridge Connector
  const dbBridge = new DatabaseBridge();

  // Enable JSON request body parsing
  app.use(express.json());

  // In-memory user active queue tickets simulation
  let activeTickets: QueueTicket[] = [];

  // 1. Initialize Gemini client if API key is provided
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    try {
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
      console.log("Gemini API Client successfully initialized.");
    } catch (err) {
      console.warn("Failed to initialize Gemini. AI endpoints will fall back to smart algorithmic solver.", err);
    }
  } else {
    console.warn("No GEMINI_API_KEY env discovered. Falling back to rule-based routing algorithm.");
  }

  // --- API ROUTING SECTION ---

  // Standard healthcheck
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", mode: process.env.NODE_ENV || "development" });
  });

  // Get POI list as mock database (routed via Meituan database bridge)
  app.get("/api/poi/list", async (req, res) => {
    try {
      const dbPois = await dbBridge.queryPoisByCity("上海", SHANGHAI_POIS);
      res.json({ status: "success", data: dbPois });
    } catch (err: any) {
      res.status(500).json({ status: "error", message: "数据库查询失败: " + err.message });
    }
  });

  // UGC Destination Review Write Endpoint (real DB transaction simulation)
  app.post("/api/poi/review/add", async (req, res) => {
    const { poiId, author, comment, rating } = req.body;
    
    if (!poiId || !author || !comment || !rating) {
      return res.status(400).json({ status: "error", message: "评论要素不足，必须包含作者、评分与点评。" });
    }

    try {
      const newReview = await dbBridge.insertUgcReview(poiId, author, comment, parseInt(rating));
      
      // Also mirror update to server in-memory list for dynamic active rendering
      const matchedPoi = SHANGHAI_POIS.find(p => p.id === poiId);
      if (matchedPoi) {
        if (!matchedPoi.reviews) matchedPoi.reviews = [];
        matchedPoi.reviews = [newReview, ...matchedPoi.reviews];
        const sum = matchedPoi.reviews.reduce((acc, r) => acc + r.rating, 0);
        matchedPoi.rating = parseFloat((sum / matchedPoi.reviews.length).toFixed(1));
      }

      res.json({ status: "success", data: newReview });
    } catch (err: any) {
      res.status(500).json({ status: "error", message: "UGC写入数据库事务异常: " + err.message });
    }
  });

  // Proxy route for Tongyi Qianwen (Qwen) AI assistant
  app.post("/api/qwen/chat", async (req, res) => {
    const { messages = [], model = "qwen-plus", context } = req.body;
    const qwenApiKey = process.env.QWEN_API_KEY;

    // 将 context 融合到最后一个消息中，以便让导游AI知晓现状
    const lastMsg = { ...messages[messages.length - 1] };
    if (context) {
      lastMsg.content = `[旅途上下文信息: 目标城市: ${context.city}, 目的地列表: ${context.destinations.join(', ')}, 偏好标签: ${context.prefs.join(', ')}, 其他自定义要求: ${context.freePrefs}] \n\n 用户指令: ${lastMsg.content}`;
    }
    const updatedMessages = [...messages.slice(0, -1), lastMsg];

    if (!qwenApiKey || qwenApiKey === "MY_QWEN_API_KEY") {
      // Return a warm, illustrative walkthrough response if the key has not been customized in process.env yet
      const fallbackPrompt = lastMsg.content;
      console.log(`Qwen chat requested with fallback. Prompt: "${fallbackPrompt}"`);
      
      let replyText = "你好！我是即游集成的 Qwen (通义千问) 随行 AI 导游！✨\n\n";
      
      if (fallbackPrompt.includes("排队")) {
        replyText += `关于您问的排队避峰：建议重点关注陶陶居等地方，可以使用即游的【免排队一键叫号】功能。多用步行和美团单车串联可以为您节省平均35%的额外时间哦！🚶‍♂️`;
      } else if (fallbackPrompt.includes("美食")) {
        replyText += `关于推荐当地特色吃喝：根据您当前的定位和目的地，本榜单上口碑Top的几家老字号非常推荐！即游百宝箱中还有特惠代金券，可以顺便省钱。`;
      } else {
        replyText += `您提出的旅行问题非常有意思！建议选择低碳骑行方式，吹着微风体验小街里弄的光影与人间烟火。祝您拥有一段完美的即兴漫游之旅！🌲`;
      }

      return res.json({
        status: "placeholder",
        reply: replyText
      });
    }

    try {
      // Call Alibaba Cloud DashScope compatible mode OpenAI interface
      const response = await fetch("https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${qwenApiKey}`
        },
        body: JSON.stringify({
          model: model,
          messages: updatedMessages,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errDetail = await response.text();
        throw new Error(`DashScope API returned status ${response.status}: ${errDetail}`);
      }

      const resData = await response.json();
      const assistantReply = resData?.choices?.[0]?.message?.content || "没有收到有效的回复内容。";
      
      return res.json({
        status: "success",
        reply: assistantReply
      });
    } catch (err: any) {
      console.error("Failed to query Qwen API:", err);
      return res.status(500).json({
        status: "error",
        message: `Qwen 接口调用发生异常: ${err.message}`
      });
    }
  });

  // Route Generator: Main core logic with support for user text search, addedPoiIds, and 1-spot initial track
  app.post("/api/route/generate", async (req, res) => {
    const { 
      city = "上海", 
      theme = "Citywalk", 
      userIntents = "", 
      budgetType = "balanced", 
      intensityType = "moderate", 
      avoidQueue = false, 
      useLowCarbon = false,
      corePoiId = "",
      addedPoiIds = [],
      destinationName = "",
      destinationNames = [], // Support array of multiple destinations
      startLocationName = "常熟路地铁站" // The user's custom start location
    } = req.body;

    console.log(`Generating route: Origin="${startLocationName}", Destinations=${JSON.stringify(destinationNames)}, AddedPois=${JSON.stringify(addedPoiIds)}`);

    let POIPool = [...SHANGHAI_POIS];
    let corePoiIds: string[] = [];

    // Resolve destinations to IDs within POIPool
    let namesToResolve: string[] = [];
    if (Array.isArray(destinationNames) && destinationNames.length > 0) {
      namesToResolve = destinationNames.filter(n => n && n.trim().length > 0);
    } else if (destinationName && destinationName.trim().length > 0) {
      namesToResolve = [destinationName.trim()];
    }

    if (namesToResolve.length > 0) {
      namesToResolve.forEach((name, idx) => {
        const normInput = name.trim().toLowerCase();
        const found = SHANGHAI_POIS.find(p => 
          p.name.toLowerCase().includes(normInput) || 
          p.address.toLowerCase().includes(normInput) ||
          p.subCategory.toLowerCase().includes(normInput)
        );

        if (found) {
          corePoiIds.push(found.id);
        } else {
          // Create custom POI
          const customId = `sh-custom-poi-${idx}-${Date.now()}`;
          const latJitter = 31.215 + (idx * 0.007) - 0.003;
          const lngJitter = 121.439 + (idx * 0.007) - 0.003;
          const customPoi = {
            id: customId,
            name: name,
            category: "attraction" as const,
            subCategory: "自定义打卡点",
            rating: 4.8,
            avgPrice: 0,
            crowdBusterRating: 5,
            waitMeals: 0,
            estimatedWaitMinutes: 0,
            location: { lat: latJitter, lng: lngJitter },
            introduction: `用户指定打卡的目的地：${name}。`,
            address: `上海市区 · ${name}`,
            ugcKeywords: ["指定路线"],
            reviews: [],
            carbonSavedKg: 0.1
          };
          POIPool.push(customPoi);
          corePoiIds.push(customId);
        }
      });
    }

    // Fallbacks
    if (corePoiIds.length === 0) {
      if (corePoiId) {
        corePoiIds.push(corePoiId);
      } else {
        corePoiIds.push(SHANGHAI_POIS[0].id);
      }
    }

    // Filter POIs internally by queue avoidance rate if requested
    if (avoidQueue) {
      POIPool.sort((a, b) => b.crowdBusterRating - a.crowdBusterRating);
    }

    // Use fast smart deterministic solver with startLocationName
    const finalPlan = generateAlgorithmicRoute(
      POIPool, 
      theme, 
      budgetType, 
      intensityType, 
      useLowCarbon, 
      corePoiIds, 
      addedPoiIds,
      startLocationName
    );
    finalPlan.isFallback = !ai;
    return res.json({ status: "success", data: finalPlan });
  });

  // Dynamic swap endpoint for: "不喜欢这个点 -> 换一个"
  app.post("/api/route/swap", (req, res) => {
    const { routePlan, poiIdToReplace, categoryFilter, useLowCarbon } = req.body;
    
    if (!routePlan || !poiIdToReplace) {
      return res.status(400).json({ status: "error", message: "Missing required parameters" });
    }

    const currentPlan = routePlan as RoutePlan;
    const allPois = [...SHANGHAI_POIS];
    
    // Find already used POI IDs in this route to avoid choosing duplicates
    const usedPoiIds = currentPlan.steps.map(s => s.poiId);

    // Find the original step that we want to swap
    const targetIdx = currentPlan.steps.findIndex(s => s.poiId === poiIdToReplace);
    if (targetIdx === -1) {
      return res.status(404).json({ status: "error", message: "POI to replace not found in current route." });
    }

    const targetStep = currentPlan.steps[targetIdx];
    const category = categoryFilter || targetStep.poi.category;

    // Filter potential replacements of similar category that aren't already used
    let candidates = allPois.filter(p => p.category === category && !usedPoiIds.includes(p.id));

    // If no candidate available, relax category but avoid duplicates
    if (candidates.length === 0) {
      candidates = allPois.filter(p => !usedPoiIds.includes(p.id));
    }

    if (candidates.length === 0) {
      // Absolute fallback, just allow duplicate of the catalog except itself
      candidates = allPois.filter(p => p.id !== poiIdToReplace);
    }

    // Pick the highest rating or closest one
    // Let's just pick the first candidate
    const replacementPOI = candidates[0] || SHANGHAI_POIS[0];

    // Create a new step in place
    const updatedSteps = [...currentPlan.steps];
    updatedSteps[targetIdx] = {
      poiId: replacementPOI.id,
      poi: replacementPOI,
      scheduledTime: targetStep.scheduledTime,
      activityDescription: `🌟【智能替换推荐】：已为您无缝替换为【${replacementPOI.name}】(${replacementPOI.subCategory})。${replacementPOI.introduction.slice(0, 45)}...`
    };

    // Re-structure transition legs (segments), recalc durations/costs/carbon
    const reCalculatedPlan = rebuildRouteGeometry(currentPlan.id, currentPlan.title, currentPlan.tagline, currentPlan.costType, currentPlan.timeIntensity, updatedSteps, useLowCarbon);

    res.json({ status: "success", data: reCalculatedPlan });
  });

  // Dynamic route compaction / trimming endpoint: "时间不够 -> 自动精简"
  app.post("/api/route/trim", (req, res) => {
    const { routePlan, useLowCarbon } = req.body;
    
    if (!routePlan) {
      return res.status(400).json({ status: "error", message: "Missing route plan" });
    }

    const currentPlan = routePlan as RoutePlan;
    if (currentPlan.steps.length <= 2) {
      return res.json({ 
        status: "success", 
        data: currentPlan, 
        message: "当前路线已足够精炼，无法进一步压缩。" 
      });
    }

    // Trim rule: Eliminate least-priority items or middle cafe/entertainment if exists.
    // Let's remove the middle-indexed steps, keeping the first (usually key starter / attraction)
    // and the last (usually key food / evening landscape).
    const originalSteps = [...currentPlan.steps];
    let trimmedSteps: RouteStep[] = [];

    // Prioritize food and attractions, remove cafe/entertainment to save time
    const foodAndAttractions = originalSteps.filter(s => s.poi.category === 'food' || s.poi.category === 'attraction');
    
    if (foodAndAttractions.length >= 2) {
      trimmedSteps = foodAndAttractions;
    } else {
      // Just drop the 2nd step
      trimmedSteps = originalSteps.filter((_, idx) => idx !== 1);
    }

    // Compress time slots so there are no large gaps
    // Let's rewrite the scheduled times of remaining steps
    const newTimesBlock = ["10:30 - 12:30", "13:00 - 15:00", "15:30 - 18:00", "18:30 - 21:00"];
    const formattedSteps = trimmedSteps.map((step, idx) => {
      return {
        ...step,
        scheduledTime: newTimesBlock[idx] || step.scheduledTime,
        activityDescription: `⏱️【时空深度精简】：由于时间有限，AI已精简非必要行程，帮您留出充裕游玩缓冲。在此尽情享受！`
      };
    });

    const rebuiltPlan = rebuildRouteGeometry(
      currentPlan.id,
      currentPlan.title + " (精简畅玩版)",
      "⏰ 时间不够智能精妙压缩，只去最精华的部分",
      currentPlan.costType,
      'relaxed',
      formattedSteps,
      useLowCarbon
    );

    res.json({ status: "success", data: rebuiltPlan });
  });

  // Meituan Queuing Action Simulator: Create Virtual Queue Ticket (routed via Meituan database bridge)
  app.post("/api/queue/create", async (req, res) => {
    const { poiId } = req.body;
    const poi = SHANGHAI_POIS.find(p => p.id === poiId);
    
    if (!poi) {
      return res.status(404).json({ status: "error", message: "POI not found" });
    }

    try {
      const newTicket = await dbBridge.createQueueTicket(poi.id, poi.name, poi.estimatedWaitMinutes, poi.waitMeals);
      activeTickets.push(newTicket);
      res.json({ status: "success", data: newTicket });
    } catch (err: any) {
      res.status(500).json({ status: "error", message: "由于数据库服务异常，无法自动排队: " + err.message });
    }
  });

  // Get active queue listings (polls and updates via Meituan database bridge)
  app.get("/api/queue/tickets", async (req, res) => {
    try {
      activeTickets = await dbBridge.updateAndFetchQueues(activeTickets);
      res.json({ status: "success", data: activeTickets });
    } catch (err: any) {
      res.status(500).json({ status: "error", message: "同步叫号数据故障: " + err.message });
    }
  });

  // Cancel queuing ticket (routed via Meituan database bridge)
  app.post("/api/queue/cancel", async (req, res) => {
    const { ticketId } = req.body;
    try {
      await dbBridge.cancelQueueTicket(ticketId);
      activeTickets = activeTickets.filter(t => t.ticketId !== ticketId);
      res.json({ status: "success", message: "Queue canceled successfully" });
    } catch (err: any) {
      res.status(500).json({ status: "error", message: "叫号撤销数据库写入异常: " + err.message });
    }
  });

  // --- VITE MIDDLEWARE OR STATIC FILE HOSTING SETUP ---
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    console.log("Mounting Vite Server Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // --- WEB SERVER BOOTSTRAP ---
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`========================================`);
    console.log(` 即游 AI Hackathon Server Loaded!`);
    console.log(` Portal Running on http://localhost:${PORT}`);
    console.log(`========================================`);
  });
}

// Helper to assemble and structure raw Gemini JSON routes
function enrichAndStructureRoute(generatedPlan: any, pool: POIData[], useLowCarbon: boolean): RoutePlan {
  const finalSteps: RouteStep[] = [];
  const stepsData = generatedPlan.steps || [];

  for (let idx = 0; idx < stepsData.length; idx++) {
    const gStep = stepsData[idx];
    // Find match in POI catalogue, fallback to random if missing or typo
    let matchedPOI = pool.find(p => p.id === gStep.poiId);
    if (!matchedPOI) {
      matchedPOI = pool[Math.floor(Math.random() * pool.length)];
    }

    finalSteps.push({
      poiId: matchedPOI.id,
      poi: matchedPOI,
      scheduledTime: gStep.scheduledTime || `${10 + idx * 2}:00 - ${11 + idx * 2}:30`,
      activityDescription: gStep.activityDescription || matchedPOI.introduction
    });
  }

  // Re-assemble and generate segment connections between nodes
  return rebuildRouteGeometry(
    "route-" + Date.now(),
    generatedPlan.title || "美团特色顺路 Citywalk",
    generatedPlan.tagline || "吃喝骑行，路上的美满惊喜之约",
    generatedPlan.costType || 'balanced',
    generatedPlan.timeIntensity || 'moderate',
    finalSteps,
    useLowCarbon
  );
}

// Generate deterministic route supporting user start location as Step 0 + custom destinations + suggestions
function generateAlgorithmicRoute(
  pool: POIData[], 
  theme: string, 
  budgetType: 'budget' | 'balanced' | 'premium', 
  intensityType: 'relaxed' | 'moderate' | 'packed',
  useLowCarbon: boolean,
  corePoiIds: string[] | string = [],
  addedPoiIds: string[] = [],
  startLocationName: string = "常熟路地铁站"
): RoutePlan {
  const selectedPois: POIData[] = [];
  const descriptions: string[] = [];

  // 1. Resolve coordinates for user starting location (Step 0)
  const normStart = startLocationName.trim().toLowerCase();
  let startLat = 31.2155;
  let startLng = 121.4395; // default coordinates for 常熟路地铁站

  if (normStart.includes("人民广场")) {
    startLat = 31.2330;
    startLng = 121.4740;
  } else if (normStart.includes("徐家汇")) {
    startLat = 31.1940;
    startLng = 121.4370;
  } else if (normStart.includes("静安寺")) {
    startLat = 31.2244;
    startLng = 121.4455;
  } else if (normStart.includes("上海站") || normStart.includes("火车站")) {
    startLat = 31.2490;
    startLng = 121.4550;
  } else if (normStart.includes("虹桥")) {
    startLat = 31.1960;
    startLng = 121.3360;
  } else if (normStart.includes("外滩")) {
    startLat = 31.2400;
    startLng = 121.4900;
  } else {
    // If they typed something else, search in pool for a match
    const matchedStart = pool.find(p => p.name.toLowerCase().includes(normStart) || p.address.toLowerCase().includes(normStart));
    if (matchedStart) {
      startLat = matchedStart.location.lat;
      startLng = matchedStart.location.lng;
    }
  }

  // Create Step 0 POI Node representing Origin Location
  const originPoiId = "user-origin-node";
  const originPoi: POIData = {
    id: originPoiId,
    name: startLocationName || "常熟路地铁站（当前定位起点）",
    category: "attraction" as const,
    subCategory: "定位起点",
    rating: 5.0,
    avgPrice: 0,
    crowdBusterRating: 5,
    waitMeals: 0,
    estimatedWaitMinutes: 0,
    location: { lat: startLat, lng: startLng },
    introduction: `这是您选择的出发起点定位：${startLocationName}。`,
    address: `起始点定位`,
    ugcKeywords: ["出发地", "我的定位"],
    reviews: [],
    carbonSavedKg: 0
  };

  // Push user start location to the head of the sequence
  selectedPois.push(originPoi);

  // Normalize corePoiIds to array
  const coreIds = Array.isArray(corePoiIds) 
    ? corePoiIds 
    : (corePoiIds ? [corePoiIds] : []);

  // Filter core POIs matching IDs in the custom catalog
  const corePois = pool.filter(p => coreIds.includes(p.id) && p.id !== originPoiId);
  const coreIdSet = new Set(corePois.map(c => c.id));
  
  // Find added suggestion POIs
  const addedPois = pool.filter(p => addedPoiIds.includes(p.id) && !coreIdSet.has(p.id) && p.id !== originPoiId);

  const remaining = [
    ...corePois,
    ...addedPois
  ];

  // Sequence the remaining nodes with greedy shortest path departing from Step 0 location
  let current = originPoi;
  while (remaining.length > 0) {
    remaining.sort((a, b) => {
      const dA = getDistanceKm(current.location.lat, current.location.lng, a.location.lat, a.location.lng);
      const dB = getDistanceKm(current.location.lat, current.location.lng, b.location.lat, b.location.lng);
      return dA - dB;
    });
    const next = remaining.shift()!;
    selectedPois.push(next);
    current = next;
  }

  // Create clean, literal captions for each step
  selectedPois.forEach((p, idx) => {
    if (idx === 0) {
      descriptions.push(`第0站 起点定位：从 [${p.name}] 出发开展行程。`);
    } else {
      const prev = selectedPois[idx - 1];
      const dist = getDistanceKm(prev.location.lat, prev.location.lng, p.location.lat, p.location.lng);
      const isCore = coreIdSet.has(p.id);
      
      if (isCore) {
        descriptions.push(`第${idx}站 目的地：前往 [${p.name}]（距离上站 ${dist.toFixed(1)}公里）。该地是您指定打卡的地点。`);
      } else {
        descriptions.push(`第${idx}站 顺路地：前往 [${p.name}]（距离上站 ${dist.toFixed(1)}公里）。推荐在此处顺路休息。`);
      }
    }
  });

  // Timings template
  const timelineTemplates = [
    ["10:00 - 10:15", "10:30 - 12:30", "13:00 - 15:00", "15:30 - 17:30", "18:00 - 20:30"],
    ["13:00 - 13:15", "13:30 - 15:30", "16:00 - 17:30", "18:00 - 20:30"],
    ["17:00 - 17:15", "17:30 - 19:00", "19:30 - 21:30"]
  ];
  const activeTimeline = timelineTemplates[Math.min(2, Math.max(0, 5 - selectedPois.length))] || [];

  const steps: RouteStep[] = selectedPois.map((p, idx) => ({
    poiId: p.id,
    poi: p,
    scheduledTime: activeTimeline[idx] || `${10 + idx * 2}:30 - ${11 + idx * 2}:30`,
    activityDescription: descriptions[idx] || `参观游玩 [${p.name}]。`
  }));

  const corePoisCount = corePois.length;
  const totalSpotsCount = selectedPois.length;

  const finalTitle = `自选路线 · 顺路规划方案`;
  const finalTagline = `从 [${startLocationName}] 出发，串联了 ${corePoisCount} 个目的地，共 ${totalSpotsCount} 站行程。`;

  return rebuildRouteGeometry(
    "fallback-" + Date.now(),
    finalTitle,
    finalTagline,
    budgetType,
    intensityType,
    steps,
    useLowCarbon
  );
}

// Rebuild geometric distances, transit times, costs, and carbon offsets for a full route steps array
function rebuildRouteGeometry(
  routeId: string,
  title: string,
  tagline: string,
  costType: 'budget' | 'balanced' | 'premium',
  intensityType: 'relaxed' | 'moderate' | 'packed',
  steps: RouteStep[],
  useLowCarbon: boolean
): RoutePlan {
  let totalCost = 0;
  let totalDist = 0;
  let totalDuration = 0;
  let carbonSaved = 0;

  for (let idx = 0; idx < steps.length; idx++) {
    const step = steps[idx];
    
    // Increment POI cost (using average pricing estimates)
    totalCost += step.poi.avgPrice;

    // Connect this POI with the NEXT POI if exists
    if (idx < steps.length - 1) {
      const nextPOI = steps[idx + 1].poi;
      const dist = getDistanceKm(
        step.poi.location.lat, 
        step.poi.location.lng, 
        nextPOI.location.lat, 
        nextPOI.location.lng
      );

      // Map transit mode based on carbon priority and distance
      let mode: 'walk' | 'bike' | 'taxi' | 'subway' = 'walk';
      if (useLowCarbon) {
        mode = dist <= 1.2 ? 'walk' : (dist <= 3.5 ? 'bike' : 'subway');
      } else {
        mode = dist <= 1.0 ? 'walk' : 'taxi';
      }

      const legMins = estimateDurationMins(dist, mode);
      const legCost = estimateCost(dist, mode);
      const legCarbon = estimateCarbonSaved(dist, mode);

      step.nextSegment = {
        fromPOIId: step.poiId,
        toPOIId: nextPOI.id,
        transportMode: mode,
        durationMins: legMins,
        distanceKm: dist,
        costEstimate: legCost,
        carbonSavedKg: legCarbon
      };

      totalDist += dist;
      totalDuration += legMins;
      totalCost += legCost;
      carbonSaved += legCarbon;
    }
  }

  // Adjust total metrics
  totalDist = parseFloat(totalDist.toFixed(2));
  carbonSaved = parseFloat(carbonSaved.toFixed(2));

  return {
    id: routeId,
    title,
    tagline,
    costType,
    timeIntensity: intensityType,
    totalCostEstimate: Math.ceil(totalCost),
    totalDurationMins: Math.ceil(totalDuration) + (steps.length * 90), // add estimate visit durations
    totalDistanceKm: totalDist,
    lowCarbonScoreKg: carbonSaved,
    steps
  };
}

startServer();
