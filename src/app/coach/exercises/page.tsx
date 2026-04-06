"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Dumbbell, Plus, Search, Filter, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const CATEGORIES = ["Chest", "Back", "Shoulders", "Arms", "Legs", "Core", "Cardio", "Full Body"];
const UNITS = ["KG", "LBS", "SEC", "MIN"];

export default function ExercisesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newExercise, setNewExercise] = useState({
    name: "",
    category: "Chest",
    defaultUnit: "KG",
    instructions: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["exercises", search, categoryFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      const res = await fetch(`/api/exercises?${params}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (exercise: typeof newExercise) => {
      const res = await fetch("/api/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(exercise),
      });
      if (!res.ok) throw new Error("Failed to create");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exercises"] });
      setDialogOpen(false);
      setNewExercise({ name: "", category: "Chest", defaultUnit: "KG", instructions: "" });
      toast.success("Exercise created!");
    },
    onError: () => toast.error("Failed to create exercise"),
  });

  const exercises = data?.exercises || [];
  const groupedExercises: Record<string, typeof exercises> = {};
  exercises.forEach((ex: { category: string }) => {
    if (!groupedExercises[ex.category]) groupedExercises[ex.category] = [];
    groupedExercises[ex.category].push(ex);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Exercise Library</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isLoading ? "Loading..." : `${exercises.length} exercises`}
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger>
            <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 cursor-pointer shadow">
              <Plus className="h-4 w-4 mr-2" /> Add Exercise
            </div>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Exercise</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate(newExercise);
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  placeholder="e.g. Bench Press"
                  value={newExercise.name}
                  onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={newExercise.category}
                    onValueChange={(v) => v && setNewExercise({ ...newExercise, category: v })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Default Unit</Label>
                  <Select
                    value={newExercise.defaultUnit}
                    onValueChange={(v) => v && setNewExercise({ ...newExercise, defaultUnit: v })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {UNITS.map((u) => (
                        <SelectItem key={u} value={u}>{u}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Instructions (Optional)</Label>
                <textarea
                  placeholder="Describe how to correctly perform this exercise..."
                  value={newExercise.instructions}
                  onChange={(e) => setNewExercise({ ...newExercise, instructions: e.target.value })}
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
              <Button type="submit" className="w-full cursor-pointer" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Creating..." : "Create Exercise"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={categoryFilter} onValueChange={(v) => v && setCategoryFilter(v)}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Exercise List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="border-border/50">
              <CardHeader className="pb-3">
                <Skeleton className="h-5 w-24" />
              </CardHeader>
              <CardContent className="space-y-2">
                {[...Array(3)].map((_, j) => (
                  <Skeleton key={j} className="h-12 w-full rounded-lg" />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : exercises.length === 0 ? (
        <div className="text-center py-16">
          <Dumbbell className="h-16 w-16 mx-auto text-muted-foreground/20 mb-4" />
          <h3 className="font-semibold text-lg mb-2">No exercises yet</h3>
          <p className="text-muted-foreground text-sm">Add your first exercise to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedExercises).map(([category, exs]) => (
            <Card key={category} className="border-border/50 bg-card/80">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  {category}
                  <Badge variant="secondary" className="text-xs">{exs.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {exs.map((ex: { _id: string; name: string; category: string; defaultUnit: string; instructions?: string }) => (
                  <Dialog key={ex._id}>
                    <DialogTrigger>
                      <div className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Dumbbell className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium text-sm group-hover:text-primary transition-colors">{ex.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          {ex.instructions && <Info className="h-4 w-4 text-muted-foreground" />}
                          <Badge variant="outline" className="text-xs">{ex.defaultUnit}</Badge>
                        </div>
                      </div>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Dumbbell className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <DialogTitle className="text-xl">{ex.name}</DialogTitle>
                            <DialogDescription>{ex.category}</DialogDescription>
                          </div>
                        </div>
                      </DialogHeader>
                      <div className="mt-4 space-y-4">
                        <div>
                          <h4 className="text-sm font-semibold mb-2 text-foreground">Performance Instructions</h4>
                          {ex.instructions ? (
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed bg-accent/20 p-4 rounded-md border border-border/50">
                              {ex.instructions}
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground italic">No instructions provided for this exercise.</p>
                          )}
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Badge variant="secondary">Unit: {ex.defaultUnit}</Badge>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
