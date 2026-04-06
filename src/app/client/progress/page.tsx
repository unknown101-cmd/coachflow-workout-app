"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Activity, Dumbbell, TrendingUp } from "lucide-react";
import { format } from "date-fns";

export default function ClientProgressPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["workout-history"],
    queryFn: async () => {
      const res = await fetch("/api/workouts/history");
      if (!res.ok) throw new Error("Failed to fetch history");
      return res.json();
    },
  });

  const history = data?.history || [];

  // Prepare chart data
  const chartData = history.map((w: any) => ({
    date: format(new Date(w.date), "MMM d"),
    volume: w.totalVolume,
    sets: w.totalSets,
    name: w.templateName,
  }));

  const totalVolumeAllTime = history.reduce((sum: number, w: any) => sum + w.totalVolume, 0);

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-20 p-4">
      <div className="pt-2">
        <h1 className="text-2xl font-bold">Your Progress 📈</h1>
        <p className="text-muted-foreground mt-1">Track your performance over time.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="border-border/50 bg-card/80">
          <CardContent className="p-4 flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-2">
              <Activity className="h-5 w-5 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Workouts</p>
            {isLoading ? <Skeleton className="h-6 w-12" /> : <p className="text-2xl font-bold">{history.length}</p>}
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80">
          <CardContent className="p-4 flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-full bg-chart-1/10 flex items-center justify-center mb-2">
              <Dumbbell className="h-5 w-5 text-chart-1" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Total Volume</p>
            {isLoading ? (
              <Skeleton className="h-6 w-16" />
            ) : (
              <p className="text-2xl font-bold">{(totalVolumeAllTime / 1000).toFixed(1)}k <span className="text-sm font-normal text-muted-foreground">kg</span></p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50 bg-card/80 overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-chart-2" /> Volume Trend
          </CardTitle>
          <CardDescription>Total weight moved per workout</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[250px] w-full rounded-xl" />
          ) : chartData.length === 0 ? (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm border-2 border-dashed border-border/50 rounded-xl">
              Complete your first workout to see graphs.
            </div>
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} />
                  <XAxis dataKey="date" stroke="currentColor" strokeOpacity={0.5} fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="currentColor" strokeOpacity={0.5} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="volume"
                    name="Volume (kg)"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card className="border-border/50 bg-card/80 overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            Sets Completed
          </CardTitle>
          <CardDescription>Number of sets logged per session</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[200px] w-full rounded-xl" />
          ) : chartData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm border-2 border-dashed border-border/50 rounded-xl">
              Log sets to see history.
            </div>
          ) : (
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                  <XAxis dataKey="date" stroke="currentColor" strokeOpacity={0.5} fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="currentColor" strokeOpacity={0.5} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    cursor={{ fill: 'hsl(var(--accent))', opacity: 0.4 }}
                  />
                  <Bar dataKey="sets" name="Sets" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
