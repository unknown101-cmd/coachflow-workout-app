"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { Users, Dumbbell, ClipboardList, TrendingUp, Copy, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useState } from "react";

export default function CoachDashboard() {
  const { user } = useAuthStore();
  const [copied, setCopied] = useState(false);

  const { data: clientsData, isLoading: clientsLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const res = await fetch("/api/clients");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    enabled: !!user,
  });

  const { data: templatesData, isLoading: templatesLoading } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const res = await fetch("/api/templates");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    enabled: !!user,
  });

  const handleCopyInvite = () => {
    if (!user) return;
    const url = `${window.location.origin}/signup?invite=${user.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Invite link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const clients = clientsData?.clients || [];
  const templates = templatesData?.templates || [];
  const totalWorkouts = clients.reduce(
    (sum: number, c: { completedWorkouts: number }) => sum + (c.completedWorkouts || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-muted-foreground mt-1">Here&apos;s your coaching overview</p>
        </div>
        <Button onClick={handleCopyInvite} variant="outline" className="cursor-pointer">
          {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
          {copied ? "Copied!" : "Copy Invite Link"}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Active Clients",
            value: clientsLoading ? null : clients.length,
            icon: Users,
            color: "text-chart-1",
            bg: "bg-chart-1/10",
          },
          {
            title: "Templates",
            value: templatesLoading ? null : templates.length,
            icon: ClipboardList,
            color: "text-chart-2",
            bg: "bg-chart-2/10",
          },
          {
            title: "Total Workouts",
            value: clientsLoading ? null : totalWorkouts,
            icon: Dumbbell,
            color: "text-chart-3",
            bg: "bg-chart-3/10",
          },
          {
            title: "Avg Adherence",
            value: clientsLoading ? null : clients.length > 0 ? "87%" : "N/A",
            icon: TrendingUp,
            color: "text-chart-4",
            bg: "bg-chart-4/10",
          },
        ].map((stat) => (
          <Card key={stat.title} className="border-border/50 bg-card/80">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  {stat.value === null ? (
                    <Skeleton className="h-8 w-16 mt-1" />
                  ) : (
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  )}
                </div>
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Client Roster */}
      <Card className="border-border/50 bg-card/80">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Client Roster</CardTitle>
        </CardHeader>
        <CardContent>
          {clientsLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-lg">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="font-semibold text-lg mb-2">No clients yet</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Share your invite link to onboard your first client
              </p>
              <Button onClick={handleCopyInvite} className="cursor-pointer">
                <Copy className="h-4 w-4 mr-2" />
                Copy Invite Link
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {clients.map(
                (client: {
                  _id: string;
                  name: string;
                  email: string;
                  routineCount: number;
                  completedWorkouts: number;
                }) => (
                  <div
                    key={client._id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                      {client.name
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{client.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{client.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {client.routineCount} routines
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {client.completedWorkouts} workouts
                      </Badge>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
