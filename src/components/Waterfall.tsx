import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LeakCategory } from "../lib/calc";
import { money } from "../lib/format";

const SHORT: Record<string, string> = {
  slow: "Slow replies",
  trial: "Trial conv.",
  churn: "Non-renewal",
  noshow: "No-shows",
};

/** Floating "waterfall" bars: a transparent base lifts each category onto the
 *  running cumulative total. */
export function Waterfall({ categories }: { categories: LeakCategory[] }) {
  let cum = 0;
  const rows = categories.map((c) => {
    const base = cum;
    cum += c.amount;
    return { name: SHORT[c.key] ?? c.label, base, amount: c.amount };
  });

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={rows} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: "#6a6459" }}
            interval={0}
            tickLine={false}
            axisLine={{ stroke: "#e7e3db" }}
          />
          <YAxis
            tickFormatter={(v) => money(v)}
            width={72}
            tick={{ fontSize: 11, fill: "#6a6459" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(value) => money(Number(value))}
            cursor={{ fill: "rgba(0,0,0,0.04)" }}
          />
          <Bar dataKey="base" stackId="a" fill="transparent" isAnimationActive={false} />
          <Bar
            dataKey="amount"
            stackId="a"
            radius={[4, 4, 0, 0]}
            animationDuration={900}
          >
            {rows.map((_, i) => (
              <Cell key={i} fill="#8a5300" />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
