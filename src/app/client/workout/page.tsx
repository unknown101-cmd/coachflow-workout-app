"use client";

import { useEffect, useState } from "react";
import { useWorkoutStore } from "@/stores/workout-store";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowRight, Check, X } from "lucide-react";

export default function WorkoutLogger() {
  const {
    currentExercise,
    currentExerciseIndex,
    exercises,
    sets,
    timerRunning,
    workoutStartTime,
    restTimerEnd,
    startTimer,
    stopTimer,
    startRestTimer,
    logSet,
    nextExercise,
    resetWorkout,
    loadGhostSets,
  } = useWorkoutStore();

  const [weight, setWeight] = useState<string>("");
  const [reps, setReps] = useState<string>("");
  const [setType, setSetType] = useState<string>("NORMAL");
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [restTimeRemaining, setRestTimeRemaining] = useState<number>(0);

  // Load ghost sets when component mounts (previous session data)
  useEffect(() => {
    loadGhostSets();
  }, [loadGhostSets]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning && workoutStartTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - workoutStartTime) / 1000));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, workoutStartTime]);

  // Rest timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (restTimerEnd) {
      interval = setInterval(() => {
        const remaining = Math.max(0, Math.floor((restTimerEnd - Date.now()) / 1000));
        setRestTimeRemaining(remaining);
        if (remaining <= 0 && interval) clearInterval(interval);
      }, 500);
    } else {
      setRestTimeRemaining(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [restTimerEnd]);

  // Fetch ghost set data for the current exercise
  const {
    data: ghostData,
    isLoading: ghostLoading,
  } = useQuery({
    queryKey: ["ghost", currentExercise?.id, currentExercise?.exerciseId],
    queryFn: async () => {
      const id = currentExercise?.id || currentExercise?.exerciseId;
      if (!id) return null;
      const res = await fetch(`/api/workouts/ghost?exerciseId=${id}`);
      if (!res.ok) throw new Error("Failed to fetch ghost data");
      return res.json();
    },
    enabled: !!(currentExercise?.id || currentExercise?.exerciseId),
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleLogSet = async () => {
    if (!weight || !reps) {
      toast.error("Weight and reps are required");
      return;
    }
    try {
      await logSet({
        exerciseId: currentExercise!.exerciseId || currentExercise!.id,
        weight: Number(weight),
        reps: Number(reps),
        type: setType as any,
      });
      toast.success("Set logged");
      setWeight("");
      setReps("");
      setSetType("NORMAL");
      
      if (currentExercise?.restTimeSeconds) {
        startRestTimer(currentExercise.restTimeSeconds);
      }
    } catch (e) {
      toast.error("Failed to log set");
    }
  };

  const handleCompleteWorkout = async () => {
    try {
      await fetch("/api/workouts/complete", { method: "POST" });
      toast.success("Workout completed!");
      resetWorkout();
    } catch (e) {
      toast.error("Could not complete workout");
    }
  };

  if (!exercises || exercises.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">No Active Workout</h2>
          <p className="text-muted-foreground text-sm">Start a routine from the home screen.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 max-w-2xl mx-auto mb-20">
      <Card className="bg-card/80 border-border/50">
        <CardHeader>
          <CardTitle className="text-xl">Live Workout</CardTitle>
          <p className="text-sm text-muted-foreground">Exercise {currentExerciseIndex + 1} of {exercises.length}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Timer */}
          <div className="flex items-center justify-between text-2xl font-mono bg-accent/20 p-4 rounded-xl border border-border/50">
            <span className="flex items-center gap-2">⏱️ {formatTime(elapsedTime)}</span>
            {timerRunning ? (
              <Button variant="outline" onClick={stopTimer}>Pause</Button>
            ) : (
              <Button onClick={startTimer} variant={workoutStartTime ? "outline" : "default"}>
                {workoutStartTime ? "Resume" : "Start timer"}
              </Button>
            )}
          </div>

          {/* Current Exercise */}
          {currentExercise && (
            <div className="space-y-4 mt-6">
              <div className="flex items-start justify-between">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                    {currentExerciseIndex + 1}
                  </div>
                  {currentExercise.name || currentExercise.exerciseName}
                </h2>
                <Badge variant="outline" className="text-xs">
                  Target: {currentExercise.targetSets}×{currentExercise.targetReps}
                </Badge>
              </div>

              {/* Ghost Set */}
              {ghostLoading ? (
                <Skeleton className="h-6 w-48 mb-2" />
              ) : ghostData?.lastSet ? (
                <div className="bg-secondary/30 text-secondary-foreground p-3 rounded-lg text-sm flex items-center gap-2">
                  <span className="text-muted-foreground">Previous:</span>
                  <span className="font-medium">{ghostData.lastSet.weight}kg × {ghostData.lastSet.reps} reps</span>
                </div>
              ) : (
                <div className="bg-secondary/30 text-secondary-foreground p-3 rounded-lg text-sm flex items-center gap-2">
                  <span className="text-muted-foreground">No previous records.</span>
                </div>
              )}

              {/* Rest Timer */}
              {restTimeRemaining > 0 && (
                <div className="bg-destructive/10 text-destructive p-3 rounded-lg text-center font-bold text-lg animate-pulse shadow-[0_0_15px_rgba(var(--destructive),0.2)]">
                  Rest: {restTimeRemaining}s
                </div>
              )}

              {/* Set Input */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">WEIGHT (KG)</label>
                  <Input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="e.g. 50"
                    className="h-12 text-lg text-center font-bold bg-background/50 border-border"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">REPS</label>
                  <Input
                    type="number"
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    placeholder="e.g. 10"
                    className="h-12 text-lg text-center font-bold bg-background/50 border-border"
                  />
                </div>
                <div className="col-span-2 space-y-1.5 mt-2">
                  <label className="text-xs font-medium text-muted-foreground">SET TYPE</label>
                  <Select value={setType} onValueChange={(v) => v && setSetType(v)}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NORMAL">Normal Set</SelectItem>
                      <SelectItem value="WARMUP">Warm‑up Set</SelectItem>
                      <SelectItem value="DROP">Drop Set</SelectItem>
                      <SelectItem value="FAILURE">To Failure</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="col-span-2 h-12 mt-2 font-bold text-md cursor-pointer" onClick={handleLogSet}>
                  <Check className="mr-2 h-5 w-5" /> Log Set
                </Button>
              </div>

              {/* Logged Sets summary */}
              {sets?.filter((s) => s.exerciseId === (currentExercise.exerciseId || currentExercise.id)).length > 0 && (
                <div className="mt-6 space-y-2">
                  <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Logged Sets</h3>
                  <div className="space-y-2">
                    {sets
                      .filter((s) => s.exerciseId === (currentExercise.exerciseId || currentExercise.id))
                      .map((set, i) => (
                        <div key={set.id} className="flex items-center justify-between p-2 rounded-md bg-accent/20 border border-border/50 text-sm">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-muted-foreground w-4">{i + 1}</span>
                            <span className="font-medium">{set.weight}kg × {set.reps}</span>
                          </div>
                          <Badge variant="secondary" className="text-[10px]">
                            {set.type}
                          </Badge>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 justify-between mt-8 pt-4 border-t border-border/50">
            <Button 
              variant="outline" 
              onClick={nextExercise} 
              disabled={!currentExercise || currentExerciseIndex >= exercises.length - 1}
              className="flex-1 cursor-pointer"
            >
              Next <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button 
              onClick={handleCompleteWorkout} 
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
            >
              Complete <Check className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
