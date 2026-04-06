"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useWorkoutStore } from "@/stores/workout-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, Dumbbell, Calendar, Info } from "lucide-react";
import { toast } from "sonner";

export default function ClientDashboard() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { startWorkout, isActive } = useWorkoutStore();

  const { data: routinesData, isLoading } = useQuery({
    queryKey: ["client-routines"],
    queryFn: async () => {
      const res = await fetch("/api/routines");
      if (!res.ok) throw new Error("Failed to fetch routines");
      return res.json();
    },
  });

  const routines = routinesData?.routines || [];
  const activeRoutine = routines.find((r: any) => r.status === "ACTIVE") || routines[0];

  const handleStartWorkout = async (routine: any) => {
    try {
      const exercises = (routine.exercises || []).map((ex: any) => ({
        exerciseId: ex.exerciseId || ex.id || "unknown",
        id: ex.exerciseId || ex.id || "unknown",
        name: ex.exerciseName || ex.name || "Unknown Exercise",
        exerciseName: ex.exerciseName || ex.name || "Unknown Exercise",
        targetSets: ex.defaultSets || 3,
        targetReps: ex.targetReps || 10,
        restTimeSeconds: ex.restTimeSeconds || 60,
      }));

      startWorkout({
        sessionId: `session-${Date.now()}`,
        routineId: routine._id || routine.id || "routine",
        templateName: routine.templateName || "My Routine",
        exercises,
        previousRecords: [],
      });

      router.push("/client/workout");
    } catch (e: any) {
      console.error("Failed to start workout:", e);
      toast.error("Failed to start workout: " + e.message);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-20">
      <div className="pt-2">
        <h1 className="text-2xl font-bold">Ready to train, {user?.name?.split(" ")[0]}? 💪</h1>
        <p className="text-muted-foreground mt-1">Here is your plan for today.</p>
      </div>

      {isActive && (
        <Card className="bg-primary/10 border-primary/20 shadow-md">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-primary">Workout in progress</h3>
              <p className="text-xs text-muted-foreground mt-0.5">You have an active session running.</p>
            </div>
            <Button onClick={() => router.push("/client/workout")} className="cursor-pointer">
              Resume
            </Button>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-muted-foreground" /> Your Routine
        </h2>

        {isLoading ? (
          <Card className="border-border/50">
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-10 w-full mb-3" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        ) : !activeRoutine ? (
          <Card className="border-dashed border-border/70 bg-accent/10">
            <CardContent className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mb-4">
                <Dumbbell className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">No routine assigned</h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                Your coach hasn&apos;t assigned any routines yet. Check back soon.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border/50 overflow-hidden relative group">
            <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <Badge variant="secondary" className="mb-2 bg-primary/15 text-primary hover:bg-primary/20">
                    Active Plan
                  </Badge>
                  <CardTitle>{activeRoutine.templateName}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-6">
                {(activeRoutine.exercises || []).slice(0, 3).map((ex: any, i: number) => (
                  <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-border/50 last:border-0">
                    <span className="font-medium">{ex.exerciseName}</span>
                    <span className="text-muted-foreground text-xs">
                      {ex.defaultSets} sets × {ex.targetReps} reps
                    </span>
                  </div>
                ))}
                {(activeRoutine.exercises || []).length > 3 && (
                  <div className="text-xs text-center text-muted-foreground pt-2">
                    + {(activeRoutine.exercises || []).length - 3} more exercises
                  </div>
                )}
              </div>
              <Button
                onClick={() => handleStartWorkout(activeRoutine)}
                className="w-full text-md font-semibold h-12 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-[0.98] cursor-pointer"
                disabled={isActive}
              >
                <PlayCircle className="mr-2 h-5 w-5" />
                {isActive ? "Finish Current First" : "Start Workout"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {!isLoading && (
        <Card className="border-border/50 bg-accent/20">
          <CardContent className="p-4 flex gap-3">
            <Info className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
            <div className="text-sm text-card-foreground">
              <p className="font-medium">Offline Support Active</p>
              <p className="text-muted-foreground text-xs mt-1">If you lose connection during your workout, your sets will be saved locally.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
