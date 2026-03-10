import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ChevronRight, IndianRupee, TrendingUp } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSalesRecords } from "../hooks/useQueries";
import type { SalesRecord } from "../hooks/useQueries";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    amount,
  );
}

function buildChartData(records: SalesRecord[], count: number) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    const yr = d.getFullYear();
    const mo = d.getMonth() + 1;
    const rec = records.find(
      (r) => Number(r.year) === yr && Number(r.month) === mo,
    );
    return {
      name: `${MONTHS[mo - 1]} '${String(yr).slice(-2)}`,
      Sales: rec?.salesAmount ?? 0,
      Profit: rec?.profitAmount ?? 0,
    };
  });
}

function buildYearlySummary(records: SalesRecord[]) {
  const map = new Map<number, { totalSales: number; totalProfit: number }>();
  for (const r of records) {
    const yr = Number(r.year);
    const prev = map.get(yr) ?? { totalSales: 0, totalProfit: 0 };
    map.set(yr, {
      totalSales: prev.totalSales + r.salesAmount,
      totalProfit: prev.totalProfit + r.profitAmount,
    });
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, vals]) => ({ year, ...vals }));
}

const SALES_COLOR = "#5b96db";
const PROFIT_COLOR = "#52b07a";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-card text-sm">
      <p className="font-semibold mb-1.5 text-foreground">{label}</p>
      {payload.map((p: any) => (
        <p
          key={p.name}
          style={{ color: p.color }}
          className="flex items-center gap-1"
        >
          <span>{p.name}:</span>
          <span className="font-medium">₹{formatINR(p.value)}</span>
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [reportOpen, setReportOpen] = useState(false);
  const { data: records = [], isLoading } = useSalesRecords(12);

  const chart3 = buildChartData(records, 3);
  const chart12 = buildChartData(records, 12);
  const yearly = buildYearlySummary(records);

  const totalSales3 = chart3.reduce((s, r) => s + r.Sales, 0);
  const totalProfit3 = chart3.reduce((s, r) => s + r.Profit, 0);

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="grid grid-cols-2 gap-3">
        <Card className="shadow-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">3-Month Sales</p>
            <p className="font-display text-xl font-bold text-foreground">
              ₹{formatINR(totalSales3)}
            </p>
            <Badge variant="secondary" className="mt-1.5 text-[10px]">
              Last 3 months
            </Badge>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">3-Month Profit</p>
            <p className="font-display text-xl font-bold text-foreground">
              ₹{formatINR(totalProfit3)}
            </p>
            <Badge className="mt-1.5 text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
              {totalSales3 > 0
                ? Math.round((totalProfit3 / totalSales3) * 100)
                : 0}
              % margin
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-card border-border">
        <CardHeader className="pb-2 pt-4 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-primary" />
              Sales &amp; Profit
            </CardTitle>
            <span className="text-xs text-muted-foreground">Last 3 months</span>
          </div>
        </CardHeader>
        <CardContent className="px-2 pb-4">
          {isLoading ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              Loading chart...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={chart3}
                margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(var(--border))"
                  opacity={0.5}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                  }
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  dataKey="Sales"
                  fill={SALES_COLOR}
                  radius={[4, 4, 0, 0]}
                  data-ocid="dashboard.chart_point"
                />
                <Bar
                  dataKey="Profit"
                  fill={PROFIT_COLOR}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-card border-border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
            <IndianRupee className="w-4 h-4 text-primary" />
            Monthly Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 text-xs text-muted-foreground font-medium">
                    Month
                  </th>
                  <th className="text-right py-2 text-xs text-muted-foreground font-medium">
                    Sales (₹)
                  </th>
                  <th className="text-right py-2 text-xs text-muted-foreground font-medium">
                    Profit (₹)
                  </th>
                </tr>
              </thead>
              <tbody>
                {chart3.map((row, i) => (
                  <tr
                    key={row.name}
                    className={
                      i < chart3.length - 1 ? "border-b border-border/50" : ""
                    }
                  >
                    <td className="py-2.5 font-medium text-foreground">
                      {row.name}
                    </td>
                    <td
                      className="py-2.5 text-right"
                      style={{ color: SALES_COLOR }}
                    >
                      ₹{formatINR(row.Sales)}
                    </td>
                    <td
                      className="py-2.5 text-right"
                      style={{ color: PROFIT_COLOR }}
                    >
                      ₹{formatINR(row.Profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Button
        data-ocid="dashboard.report.button"
        onClick={() => setReportOpen(true)}
        variant="outline"
        className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
      >
        View Full Report
        <ChevronRight className="w-4 h-4 ml-1" />
      </Button>

      <Sheet open={reportOpen} onOpenChange={setReportOpen}>
        <SheetContent
          side="bottom"
          className="h-[90vh] overflow-y-auto rounded-t-2xl"
        >
          <SheetHeader className="pb-4">
            <SheetTitle className="font-display">
              Full Business Report
            </SheetTitle>
          </SheetHeader>
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
                Last 12 Months
              </h3>
              {isLoading ? (
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                  Loading...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={chart12}
                    margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 9 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 9 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) =>
                        `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                      }
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Bar
                      dataKey="Sales"
                      fill={SALES_COLOR}
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="Profit"
                      fill={PROFIT_COLOR}
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
                Monthly Breakdown
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 text-xs text-muted-foreground font-medium">
                        Month
                      </th>
                      <th className="text-right py-2 text-xs text-muted-foreground font-medium">
                        Sales (₹)
                      </th>
                      <th className="text-right py-2 text-xs text-muted-foreground font-medium">
                        Profit (₹)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...chart12].reverse().map((row, i) => (
                      <tr
                        key={row.name}
                        className={
                          i < chart12.length - 1
                            ? "border-b border-border/50"
                            : ""
                        }
                      >
                        <td className="py-2 font-medium text-foreground">
                          {row.name}
                        </td>
                        <td
                          className="py-2 text-right"
                          style={{ color: SALES_COLOR }}
                        >
                          ₹{formatINR(row.Sales)}
                        </td>
                        <td
                          className="py-2 text-right"
                          style={{ color: PROFIT_COLOR }}
                        >
                          ₹{formatINR(row.Profit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
                Yearly Summary
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 text-xs text-muted-foreground font-medium">
                        Year
                      </th>
                      <th className="text-right py-2 text-xs text-muted-foreground font-medium">
                        Total Sales (₹)
                      </th>
                      <th className="text-right py-2 text-xs text-muted-foreground font-medium">
                        Total Profit (₹)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {yearly.map((row, i) => (
                      <tr
                        key={row.year}
                        className={
                          i < yearly.length - 1
                            ? "border-b border-border/50"
                            : ""
                        }
                      >
                        <td className="py-2.5 font-semibold text-foreground">
                          {row.year}
                        </td>
                        <td
                          className="py-2.5 text-right"
                          style={{ color: SALES_COLOR }}
                        >
                          ₹{formatINR(row.totalSales)}
                        </td>
                        <td
                          className="py-2.5 text-right"
                          style={{ color: PROFIT_COLOR }}
                        >
                          ₹{formatINR(row.totalProfit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
