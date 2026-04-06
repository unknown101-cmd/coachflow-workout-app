"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, ClipboardList, Trash2, GripVertical, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface TemplateExercise {
  exerciseId: string;
  exerciseName: string;
  order: number;
  defaultSets: number;
  targetReps: number;
  targetRPE: number | null;
  restTimeSeconds: number;
}

interface Template {
  _id: string;
  name: string;
  description: string;
  exercises: TemplateExercise[];
  updatedAt: string;
}

export default function TemplatesPage() {
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    exercises: [] as TemplateExercise[],
  });

  const { data: templatesData, isLoading } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const res = await fetch("/api/templates");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const { data: exercisesData } = useQuery({
    queryKey: ["exercises"],
    queryFn: async () => {
      const res = await fetch("/api/exercises");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const { data: clientsData } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const res = await fetch("/api/clients");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      setCreateOpen(false);
      setForm({ name: "", description: "", exercises: [] });
      toast.success("Template created!");
    },
    onError: () => toast.error("Failed to create template"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/templates?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success("Template deleted");
    },
  });

  const assignMutation = useMutation({
    mutationFn: async ({ templateId, clientId }: { templateId: string; clientId: string }) => {
      const res = await fetch("/api/routines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, clientId }),
      });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => {
      setAssignOpen(false);
      toast.success("Routine assigned to client!");
    },
    onError: () => toast.error("Failed to assign routine"),
  });

  const addExerciseToTemplate = (exerciseId: string, exerciseName: string) => {
    setForm((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        {
          exerciseId,
          exerciseName,
          order: prev.exercises.length + 1,
          defaultSets: 3,
          targetReps: 10,
          targetRPE: null,
          restTimeSeconds: 90,
        },
      ],
    }));
  };

  const removeExercise = (index: number) => {
    setForm((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index).map((ex, i) => ({ ...ex, order: i + 1 })),
    }));
  };

  const updateExercise = (index: number, field: keyof TemplateExercise, value: number) => {
    setForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) => (i === index ? { ...ex, [field]: value } : ex)),
    }));
  };

  const templates: Template[] = templatesData?.templates || [];
  const exercises = exercisesData?.exercises || [];
  const clients = clientsData?.clients || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Workout Templates</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isLoading ? "Loading..." : `${templates.length} templates`}
          </p>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger>
            <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 cursor-pointer shadow">
              <Plus className="h-4 w-4 mr-2" /> New Template
            </div>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Workout Template</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate(form);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Template Name</Label>
                  <Input
                    placeholder="e.g. Push Day A"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    placeholder="Optional description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>

              <Separator />

              {/* Add exercise from library */}
              <div className="space-y-2">
                <Label>Add Exercises</Label>
                <Select
                  onValueChange={(v) => {
                    const ex = exercises.find((e: { _id: string }) => e._id === v);
                    if (ex) addExerciseToTemplate(ex._id, ex.name);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an exercise to add..." />
                  </SelectTrigger>
                  <SelectContent>
                    {exercises.map((ex: { _id: string; name: string; category: string }) => (
                      <SelectItem key={ex._id} value={ex._id}>
                        {ex.name} ({ex.category})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Exercise list */}
              {form.exercises.length > 0 && (
                <div className="space-y-3">
                  {form.exercises.map((ex, index) => (
                    <div key={index} className="p-3 rounded-lg border border-border/50 bg-accent/20">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{ex.exerciseName}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeExercise(index)}
                          className="text-destructive h-7 w-7 p-0 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Sets</Label>
                          <Input
                            type="number"
                            min="1"
                            value={ex.defaultSets}
                            onChange={(e) =>
                              updateExercise(index, "defaultSets", parseInt(e.target.value) || 1)
                            }
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Reps</Label>
                          <Input
                            type="number"
                            min="1"
                            value={ex.targetReps}
                            onChange={(e) =>
                              updateExercise(index, "targetReps", parseInt(e.target.value) || 1)
                            }
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">RPE</Label>
                          <Input
                            type="number"
                            min="1"
                            max="10"
                            placeholder="-"
                            value={ex.targetRPE ?? ""}
                            onChange={(e) =>
                              updateExercise(
                                index,
                                "targetRPE",
                                e.target.value ? parseInt(e.target.value) : 0
                              )
                            }
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Rest (s)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="15"
                            value={ex.restTimeSeconds}
                            onChange={(e) =>
                              updateExercise(
                                index,
                                "restTimeSeconds",
                                parseInt(e.target.value) || 0
                              )
                            }
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Button
                type="submit"
                className="w-full cursor-pointer"
                disabled={createMutation.isPending || form.exercises.length === 0}
              >
                {createMutation.isPending ? "Creating..." : "Create Template"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Assign Dialog */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign to Client</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {clients.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-6">No clients yet</p>
            ) : (
              clients.map((client: { _id: string; name: string; email: string }) => (
                <button
                  key={client._id}
                  onClick={() => {
                    if (selectedTemplate)
                      assignMutation.mutate({
                        templateId: selectedTemplate,
                        clientId: client._id,
                      });
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:bg-accent/50 transition-colors text-left cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs">
                    {client.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{client.name}</p>
                    <p className="text-xs text-muted-foreground">{client.email}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Template List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-border/50">
              <CardHeader>
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3 w-48" />
              </CardHeader>
              <CardContent className="space-y-2">
                {[...Array(3)].map((_, j) => (
                  <Skeleton key={j} className="h-8 w-full" />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-16">
          <ClipboardList className="h-16 w-16 mx-auto text-muted-foreground/20 mb-4" />
          <h3 className="font-semibold text-lg mb-2">No templates yet</h3>
          <p className="text-muted-foreground text-sm">Create your first workout template</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((template) => (
            <Card key={template._id} className="border-border/50 bg-card/80 group">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    {template.description && (
                      <CardDescription className="text-xs mt-1">
                        {template.description}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 cursor-pointer"
                      onClick={() => {
                        setSelectedTemplate(template._id);
                        setAssignOpen(true);
                      }}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-destructive cursor-pointer"
                      onClick={() => deleteMutation.mutate(template._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {template.exercises.map((ex, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-sm py-1.5 px-2 rounded bg-accent/30"
                  >
                    <span className="text-muted-foreground text-xs mr-2">{i + 1}.</span>
                    <span className="flex-1 font-medium text-xs">{ex.exerciseName}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px] h-5">
                        {ex.defaultSets}×{ex.targetReps}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] h-5">
                        {ex.restTimeSeconds}s rest
                      </Badge>
                    </div>
                  </div>
                ))}
                {template.exercises.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-2">No exercises</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
