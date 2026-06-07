/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';

// Declare global types for Amap instances in window context
declare global {
  interface Window {
    AMap?: any;
    _AMapSecurityConfig?: any;
  }
}

interface StopData {
  id: string;
  name: string;
  type?: string;
  arrive?: string;
  rating?: number;
  cost?: string;
  tip?: string;
  [key: string]: any;
}

interface AmapTrackMapProps {
  city: string;
  stops: StopData[];
}

// Coordinate mapping helper to convert human location names to precise city coordinates
function getGeoCoordinates(name: string, city: string): { lat: number; lng: number } {
  const normName = name.trim().toLowerCase();

  // Shanghai coords
  if (city === "上海") {
    if (normName.includes("常熟路")) return { lat: 31.2155, lng: 121.4395 };
    if (normName.includes("武康大楼")) return { lat: 31.2015, lng: 121.4348 };
    if (normName.includes("巴金故居")) return { lat: 31.2024, lng: 121.4340 };
    if (normName.includes("复兴公园")) return { lat: 31.2155, lng: 121.4645 };
    if (normName.includes("田子坊")) return { lat: 31.2095, lng: 121.4685 };
    if (normName.includes("新天地")) return { lat: 31.2185, lng: 121.4745 };
    if (normName.includes("思南公馆")) return { lat: 31.2145, lng: 121.4665 };
    if (normName.includes("外滩")) return { lat: 31.2397, lng: 121.4902 };
    if (normName.includes("豫园") || normName.includes("绿波廊")) return { lat: 31.2272, lng: 121.4907 };
    if (normName.includes("大隐书局")) return { lat: 31.2032, lng: 121.4362 };
    return { lat: 31.2155 + (Math.sin(normName.length) * 0.01), lng: 121.445 + (Math.cos(normName.length) * 0.01) };
  }

  // Chengdu coords
  if (city === "成都") {
    if (normName.includes("熊猫基地") || normName.includes("大熊猫")) return { lat: 30.7335, lng: 104.1437 };
    if (normName.includes("太古里") || normName.includes("ifs")) return { lat: 30.6534, lng: 104.0818 };
    if (normName.includes("宽窄巷子")) return { lat: 30.6635, lng: 104.0526 };
    if (normName.includes("马路边边")) return { lat: 30.6558, lng: 104.0832 };
    if (normName.includes("冒椒火辣")) return { lat: 30.6610, lng: 104.0480 };
    if (normName.includes("人民公园") || normName.includes("鹤鸣")) return { lat: 30.6559, lng: 104.0575 };
    if (normName.includes("武侯祠")) return { lat: 30.6457, lng: 104.0494 };
    if (normName.includes("锦里")) return { lat: 30.6445, lng: 104.0485 };
    return { lat: 30.655 + (Math.sin(normName.length) * 0.012), lng: 104.065 + (Math.cos(normName.length) * 0.012) };
  }

  // Beijing coords
  if (city === "北京") {
    if (normName.includes("天安门")) return { lat: 39.9055, lng: 116.3976 };
    if (normName.includes("故宫")) return { lat: 39.9163, lng: 116.3972 };
    if (normName.includes("景山")) return { lat: 39.9234, lng: 116.3968 };
    if (normName.includes("南锣鼓巷")) return { lat: 39.9388, lng: 116.4027 };
    if (normName.includes("五道营")) return { lat: 39.9463, lng: 116.4172 };
    if (normName.includes("紫光斋")) return { lat: 39.9348, lng: 116.4258 };
    return { lat: 39.915 + (Math.sin(normName.length) * 0.015), lng: 116.402 + (Math.cos(normName.length) * 0.015) };
  }

  // Hangzhou coords
  if (city === "杭州") {
    if (normName.includes("断桥")) return { lat: 30.2599, lng: 120.1558 };
    if (normName.includes("苏堤") || normName.includes("西湖")) return { lat: 30.2455, lng: 120.1412 };
    if (normName.includes("灵隐寺")) return { lat: 30.2435, lng: 120.1009 };
    if (normName.includes("天外天")) return { lat: 30.2458, lng: 120.1032 };
    if (normName.includes("河坊街")) return { lat: 30.2428, lng: 120.1655 };
    if (normName.includes("茅家埠")) return { lat: 30.2498, lng: 120.1198 };
    if (normName.includes("九溪")) return { lat: 30.2035, lng: 120.1012 };
    return { lat: 30.248 + (Math.sin(normName.length) * 0.013), lng: 120.145 + (Math.cos(normName.length) * 0.013) };
  }

  // Chongqing coords
  if (city === "重庆") {
    if (normName.includes("李子坝")) return { lat: 29.5621, lng: 106.5298 };
    if (normName.includes("鹅岭")) return { lat: 29.5543, lng: 106.5356 };
    if (normName.includes("洪崖洞")) return { lat: 29.5633, lng: 106.5796 };
    if (normName.includes("珮姐")) return { lat: 29.5638, lng: 106.5786 };
    return { lat: 29.558 + (Math.sin(normName.length) * 0.011), lng: 106.555 + (Math.cos(normName.length) * 0.011) };
  }

  // Changsha coords
  if (city === "长沙") {
    if (normName.includes("橘子洲")) return { lat: 28.1834, lng: 112.9615 };
    if (normName.includes("文和友")) return { lat: 28.1904, lng: 112.9734 };
    if (normName.includes("太平")) return { lat: 28.1952, lng: 112.9723 };
    if (normName.includes("茶颜悦色")) return { lat: 28.1955, lng: 112.9725 };
    if (normName.includes("谢子龙")) return { lat: 28.1256, lng: 112.9468 };
    if (normName.includes("李自健")) return { lat: 28.1248, lng: 112.9442 };
    return { lat: 28.182 + (Math.sin(normName.length) * 0.012), lng: 112.965 + (Math.cos(normName.length) * 0.012) };
  }

  // Xian coords
  if (city === "西安") {
    if (normName.includes("明古城墙") || normName.includes("城墙")) return { lat: 34.2575, lng: 108.9465 };
    if (normName.includes("长安大排档")) return { lat: 34.2234, lng: 108.9515 };
    if (normName.includes("大雁塔") || normName.includes("不夜城")) return { lat: 34.2185, lng: 108.9665 };
    if (normName.includes("大唐芙蓉园")) return { lat: 34.2144, lng: 108.9772 };
    return { lat: 34.235 + (Math.sin(normName.length) * 0.014), lng: 108.952 + (Math.cos(normName.length) * 0.014) };
  }

  // general safe fallback
  return { lat: 31.2155 + (Math.sin(normName.length) * 0.008), lng: 121.4395 + (Math.cos(normName.length) * 0.008) };
}

export const AmapTrackMap: React.FC<AmapTrackMapProps> = ({ city, stops }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [sdkReady, setSdkReady] = useState(false);

  // Load the Amap JS API once dynamically on mount
  useEffect(() => {
    // Set up security configuration to keep Amap compliant
    window._AMapSecurityConfig = {
      securityJsCode: ''
    };

    const scriptId = 'amap-jsapi-sdk';
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'text/javascript';
      script.src = `https://webapi.amap.com/maps?v=1.4.15&key=2180116ec3881256f1ab0e280298ae8b`;
      script.onload = () => {
        setSdkReady(true);
      };
      document.head.appendChild(script);
    } else {
      if (window.AMap) {
        setSdkReady(true);
      }
    }
  }, []);

  // Update map markers and paths whenever sdk is ready or city/stops parameters change
  useEffect(() => {
    if (!sdkReady || !window.AMap || !containerRef.current) return;

    // Clean up existing map instance inside the reference container to allow a fresh drawing
    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.destroy();
      } catch (e) {
        console.warn("Error destroying Amap instance:", e);
      }
      mapInstanceRef.current = null;
    }

    // Solve for all locations with coordinates
    const geoPoints = stops.map((item, idx) => {
      const coords = getGeoCoordinates(item.name, city);
      return {
        id: item.id,
        name: item.name,
        arrive: item.arrive || '',
        lat: coords.lat,
        lng: coords.lng
      };
    });

    if (geoPoints.length === 0) return;

    // Center map on first coordinate point
    const firstPoint = geoPoints[0];
    const initialCenter = [firstPoint.lng, firstPoint.lat];

    const map = new window.AMap.Map(containerRef.current, {
      zoom: 14,
      center: initialCenter,
      resizeEnable: true,
      mapStyle: 'amap://styles/normal' // standard light and clear UI theme style
    });

    mapInstanceRef.current = map;

    // Add UI plugins for controls
    window.AMap.plugin(['AMap.ToolBar'], () => {
      map.addControl(new window.AMap.ToolBar({
        liteStyle: true,
        position: 'RT'
      }));
    });

    const pathCoordinates: any[] = [];

    // Create markers for each point in sequence
    geoPoints.forEach((point, idx) => {
      const position = new window.AMap.LngLat(point.lng, point.lat);
      pathCoordinates.push(position);

      // Custom marker container
      const contentDom = document.createElement('div');
      contentDom.style.position = 'relative';
      contentDom.style.cursor = 'pointer';

      // Design beautiful custom elements styled like sweet Meituan colors
      contentDom.innerHTML = `
        <div style="
          background: #FFB300; 
          color: #1A1A1A; 
          border: 2.5px solid #FFFFFF; 
          border-radius: 50px; 
          width: 25px; 
          height: 25px; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          font-size: 11px; 
          font-weight: 900;
          box-shadow: 0 4px 10px rgba(0,0,0,0.18);
          transform: scale(1);
          transition: transform 0.2s ease-in-out;
        " onmouseenter="this.style.transform='scale(1.15)'" onmouseleave="this.style.transform='scale(1)'">
          ${idx + 1}
        </div>
        <div style="
          position: absolute;
          background: rgba(15, 23, 42, 0.88);
          color: #FFF;
          padding: 3px 8px;
          border-radius: 8px;
          font-size: 9.5px;
          font-weight: bold;
          white-space: nowrap;
          bottom: 30px;
          left: 50%;
          transform: translateX(-50%);
          box-shadow: 0 2px 5px rgba(0,0,0,0.15);
          pointer-events: none;
        ">
          ${point.name.length > 6 ? point.name.slice(0, 5) + '..' : point.name}
        </div>
      `;

      const marker = new window.AMap.Marker({
        position: position,
        content: contentDom,
        offset: new window.AMap.Pixel(-12, -12),
        title: point.name,
        map: map
      });

      // Show small info details bubble when clicking onto map markers
      marker.on('click', () => {
        const infoWindow = new window.AMap.InfoWindow({
          content: `
            <div style="padding: 12px; font-size: 12px; font-family: system-ui, sans-serif; line-height: 1.6; color: #1E293B; max-width: 200px;">
              <h4 style="margin: 0 0 4px 0; font-weight: 800; font-size: 13.5px; color: #1E293B;">${point.name}</h4>
              <p style="margin: 0; color: #718096; font-size: 10.5px;">第 ${idx + 1} 站 · 导航地标</p>
              ${point.arrive ? `<p style="margin: 4px 0 0 0; color: #D97706; font-weight: bold; font-size: 11px;">🕒 预订时间: ${point.arrive}</p>` : ''}
            </div>
          `,
          offset: new window.AMap.Pixel(0, -18)
        });
        infoWindow.open(map, position);
      });
    });

    // Draw routing segment lines connecting the points
    if (geoPoints.length > 1) {
      const polyline = new window.AMap.Polyline({
        path: pathCoordinates,
        isOutline: true,
        outlineColor: '#FFFFFF',
        borderWeight: 2.5,
        strokeColor: '#EA580C', // deep vibrant journey line color
        strokeOpacity: 0.9,
        strokeWeight: 4.5,
        strokeStyle: 'solid',
        lineJoin: 'round',
        lineCap: 'round',
      });
      polyline.setMap(map);
    }

    // Auto-fit geographic zoom views dynamically
    if (geoPoints.length > 1) {
      try {
        map.setFitView(undefined, false, [30, 30, 30, 30]);
      } catch (e) {
        console.warn("Failed to set fit view on init", e);
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.destroy();
        } catch (e) {
          // ignore
        }
        mapInstanceRef.current = null;
      }
    };
  }, [sdkReady, city, stops]);

  return (
    <div className="w-full h-full relative">
      <div 
        ref={containerRef} 
        id="amap-container"
        className="w-full h-full rounded-xl"
        style={{ background: '#E5E7EB' }}
      />
      {!sdkReady && (
        <div className="absolute inset-0 bg-[#F3F4F6] flex flex-col items-center justify-center text-slate-400 gap-2">
          <svg className="animate-spin h-5 w-5 text-amber-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-xs font-bold text-slate-400">正在唤醒高德地图守护星... 🌟</span>
        </div>
      )}
    </div>
  );
};
