"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { UserCircle, Mail, Key, LogOut, Settings, CalendarDays, Award } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { format } from "date-fns";

export default function ProfilePage() {
  const router = useRouter();

  const { data: userData, isLoading } = useQuery({
    queryKey: ["auth-user"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) throw new Error("Not authenticated");
      return res.json();
    },
  });

  const { data: historyData } = useQuery({
    queryKey: ["workout-history"],
    queryFn: async () => {
      const res = await fetch("/api/workouts/history");
      if (!res.ok) return { history: [] };
      return res.json();
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error("Logout failed");
    },
    onSuccess: () => {
      toast.success("Successfully logged out");
      router.push("/login");
    },
    onError: () => {
      toast.error("Failed to log out");
    },
  });

  const user = userData?.user;
  const history = historyData?.history || [];

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-lg mx-auto pb-24">
        <Skeleton className="h-[200px] w-full rounded-xl" />
        <Skeleton className="h-[150px] w-full rounded-xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
        <p className="text-muted-foreground">Please log in to view your profile.</p>
        <Button onClick={() => router.push("/login")}>Go to Login</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-lg mx-auto pb-24">
      <div className="px-1">
        <h1 className="text-2xl font-bold tracking-tight">Your Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your account and settings</p>
      </div>

      {/* User Info Card */}
      <Card className="border-border/50 bg-card/80 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-24 bg-linear-to-r from-primary/20 via-primary/5 to-transparent" />
        <CardContent className="pt-12 pb-6 relative z-10 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-background border-4 border-card flex items-center justify-center shadow-lg mb-4">
            <UserCircle className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-xl font-bold">{user.name}</h2>
          <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-1 justify-center">
            <Mail className="h-3.5 w-3.5" /> {user.email}
          </p>
          <div className="mt-4 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wider uppercase border border-primary/20">
            {user.role}
          </div>
        </CardContent>
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-4 flex flex-col items-center justify-center text-center">
            <Award className="h-6 w-6 text-yellow-500 mb-2" />
            <p className="text-2xl font-bold">{history.length}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">Completed<br/>Sessions</p>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-4 flex flex-col items-center justify-center text-center">
            <CalendarDays className="h-6 w-6 text-blue-500 mb-2" />
            <p className="text-2xl font-bold whitespace-nowrap">
              {history.length > 0 ? format(new Date(history[0].completedAt), "MMM d") : "None"}
            </p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">Last<br/>Workout</p>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card className="border-border/50">
        <CardContent className="p-0">
          <div className="divide-y divide-border/50">
            <button className="w-full flex items-center justify-between p-4 hover:bg-accent/50 transition-colors text-left">
              <div className="flex items-center gap-3">
                <Settings className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium text-sm">Account Settings</span>
              </div>
            </button>
            <button className="w-full flex items-center justify-between p-4 hover:bg-accent/50 transition-colors text-left">
              <div className="flex items-center gap-3">
                <Key className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium text-sm">Change Password</span>
              </div>
            </button>
            <button 
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="w-full flex items-center justify-between p-4 hover:bg-destructive/10 transition-colors text-left text-destructive cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <LogOut className="h-5 w-5" />
                <span className="font-medium text-sm">
                  {logoutMutation.isPending ? "Logging out..." : "Log Out"}
                </span>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
