'use client';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';
import { format, parseISO } from 'date-fns';

interface AreaData {
  date: string;
  generated: number;
  saved: number;
}

interface BarData {
  name: string;
  value: number;
  fill: string;
}

type ChartData = AreaData[] | BarData[];

interface ChartComponentProps {
  type: 'area' | 'bar';
  data: ChartData;
  title: string;
  description?: string;
}

// Custom tooltip — must be a proper React component for Recharts
interface TooltipProps {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-ink-900 dark:bg-ink-100 text-ink-50 dark:text-ink-900 px-3.5 py-2.5 rounded-xl text-xs shadow-card-hover border border-ink-700 dark:border-ink-200">
      {label && (
        <p className="font-medium mb-1.5 text-ink-200 dark:text-ink-700">
          {label}
        </p>
      )}
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: p.color }}
          />
          <span className="text-ink-300 dark:text-ink-600">{p.name}:</span>
          <span className="font-medium">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

const TICK_STYLE = {
  fontSize: 11,
  fill: '#a09990',
  fontFamily: 'DM Sans, sans-serif',
};

export function ChartComponent({ type, data, title, description }: ChartComponentProps) {
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-5">
        <h3 className="font-display text-lg text-ink-800 dark:text-ink-200">{title}</h3>
        {description && (
          <p className="text-xs text-ink-400 dark:text-ink-500 mt-0.5">{description}</p>
        )}
      </div>

      <ResponsiveContainer width="100%" height={220}>
        {type === 'area' ? (
          <AreaChart
            data={data as AreaData[]}
            margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
          >
            <defs>
              <linearGradient id="gradGen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradSaved" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4a8552" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#4a8552" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(160,153,144,0.12)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={TICK_STYLE}
              tickFormatter={v => {
                try { return format(parseISO(v), 'MMM d'); } catch { return v; }
              }}
              axisLine={false}
              tickLine={false}
              dy={6}
            />
            <YAxis
              tick={TICK_STYLE}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              dx={-4}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 11, fontFamily: 'DM Sans, sans-serif', paddingTop: 12 }}
              iconType="circle"
              iconSize={8}
            />
            <Area
              type="monotone"
              dataKey="generated"
              stroke="#f59e0b"
              strokeWidth={2}
              fill="url(#gradGen)"
              name="Generated"
              dot={{ r: 3, fill: '#f59e0b', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#f59e0b' }}
            />
            <Area
              type="monotone"
              dataKey="saved"
              stroke="#4a8552"
              strokeWidth={2}
              fill="url(#gradSaved)"
              name="Saved"
              dot={{ r: 3, fill: '#4a8552', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#4a8552' }}
            />
          </AreaChart>
        ) : (
          <BarChart
            data={data as BarData[]}
            margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(160,153,144,0.12)"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tick={TICK_STYLE}
              axisLine={false}
              tickLine={false}
              dy={6}
            />
            <YAxis
              tick={TICK_STYLE}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              dx={-4}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(160,153,144,0.08)' }} />
            <Bar
              dataKey="value"
              radius={[6, 6, 3, 3] as [number, number, number, number]}
              maxBarSize={56}
              name="Count"
            >
              {(data as BarData[]).map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
