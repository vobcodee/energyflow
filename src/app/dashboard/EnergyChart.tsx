"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { EnergyPoint } from "@/lib/energyEngine";

interface EnergyChartProps {
  points: EnergyPoint[];
}

export default function EnergyChart({ points }: EnergyChartProps) {
  const [isMounted, setIsMounted] = useState(false);

  // Avoid hydration mismatch by waiting for mount
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="w-full h-72 flex items-center justify-center bg-white/5 rounded-xl border border-white/5 animate-pulse">
        <span className="text-sm text-gray-500 font-mono">Loading chart...</span>
      </div>
    );
  }

  // Find the boundary index where future starts, to connect the lines seamlessly
  const transitionIndex = points.findIndex((pt) => pt.isFuture);
  const connectIndex = transitionIndex > 0 ? transitionIndex - 1 : 0;

  // Process data for the past (solid line)
  const pastData = points.map((pt, idx) => ({
    time: pt.time,
    value: idx <= connectIndex ? pt.value : null,
  }));

  // Process data for the future (dashed line)
  const futureData = points.map((pt, idx) => ({
    time: pt.time,
    // Connects from the last past data point forward
    value: idx >= connectIndex ? pt.value : null,
  }));

  // Find the 'Now' time label (first future point or last past point)
  const nowPoint = points[connectIndex] || points[0];
  const nowLabel = nowPoint.time;

  // Filter X-Axis ticks to avoid crowding (render every 4 hours starting from wake-up)
  const ticks = points
    .filter((_, idx) => idx % 4 === 0)
    .map((pt) => pt.time);

  // Custom Tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const val = payload[0].value ?? payload[1]?.value;
      const dataPoint = points.find((pt) => pt.time === payload[0].payload.time);
      if (!val) return null;

      return (
        <div className="bg-black border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-xs text-gray-400 font-mono">{payload[0].payload.time}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-accent animate-ping" />
            <span className="text-sm font-bold text-white">Energy: {val}%</span>
          </div>
          {dataPoint && (
            <span className="text-[10px] text-accent/80 font-semibold block mt-1">
              {dataPoint.isFuture ? "🔮 Prediction" : "📊 Actual"}
            </span>
          )}
        </div>
      );
    };
    return null;
  };

  return (
    <div className="w-full h-80 rounded-2xl bg-white/5 border border-white/5 p-4 md:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">
            24-Hour Energy Forecast
          </h3>
          <p className="text-xs text-gray-500">Solid: Actual • Dashed: Forecasted</p>
        </div>
      </div>

      <div className="w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF8A00" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#FF8A00" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorFuture" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF8A00" stopOpacity={0.05} />
                <stop offset="95%" stopColor="#FF8A00" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(255,255,255,0.05)"
            />

            <XAxis
              dataKey="time"
              ticks={ticks}
              stroke="rgba(255,255,255,0.3)"
              fontSize={10}
              fontFamily="monospace"
              tickLine={false}
              axisLine={false}
              dy={10}
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              stroke="rgba(255,255,255,0.3)"
              fontSize={10}
              fontFamily="monospace"
              tickLine={false}
              axisLine={false}
              dx={-5}
            />

            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.1)" }} />

            {/* Vertical Indicator for Now */}
            <ReferenceLine
              x={nowLabel}
              stroke="#FF8A00"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              label={{
                value: "Now",
                position: "insideTopRight",
                fill: "#FF8A00",
                fontSize: 9,
                fontWeight: "bold",
                fontFamily: "monospace",
                dy: -10,
              }}
            />

            {/* Area for Past Data (Solid) */}
            <Area
              type="monotone"
              dataKey="value"
              data={pastData}
              stroke="#FF8A00"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorPast)"
              dot={false}
              activeDot={{ r: 6, fill: "#FF8A00", stroke: "#000", strokeWidth: 2 }}
            />

            {/* Area for Future Data (Dashed) */}
            <Area
              type="monotone"
              dataKey="value"
              data={futureData}
              stroke="#FF8A00"
              strokeWidth={2.5}
              strokeDasharray="5 5"
              fillOpacity={1}
              fill="url(#colorFuture)"
              dot={false}
              activeDot={{ r: 5, fill: "#FF8A00", stroke: "#000", strokeWidth: 1.5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
