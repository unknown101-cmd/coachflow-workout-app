"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Users, Link, Search, UserCircle, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function ClientsPage() {
  const [search, setSearch] = useState("");

  const { data: authData } = useQuery({
    queryKey: ["auth-user"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const { data: clientsData, isLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const res = await fetch("/api/clients");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const clients = clientsData?.clients || [];
  const user = authData?.user;

  const copyInviteLink = () => {
    if (!user?.id) return;
    const link = `${window.location.origin}/signup?invite=${user.id}`;
    navigator.clipboard.writeText(link);
    toast.success("Invite link copied to clipboard!");
  };

  const filteredClients = clients.filter(
    (c: { name: string; email: string }) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Client Management</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isLoading ? "Loading..." : `Manage your ${clients.length} active clients`}
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger>
            <div className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 cursor-pointer shadow">
              <Link className="h-4 w-4 mr-2" /> Invite Client
            </div>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite a New Client</DialogTitle>
              <DialogDescription>
                Share this unique invite link with a client. When they sign up using it, they will be automatically assigned to you.
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center space-x-2 mt-4">
              <Input
                readOnly
                value={user?.id ? `${window.location.origin}/signup?invite=${user.id}` : "Loading..."}
                className="bg-muted/50 font-mono text-xs"
              />
              <Button onClick={copyInviteLink} className="shrink-0 cursor-pointer">
                Copy
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search clients by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="border-border/50">
              <CardHeader className="flex flex-row items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="text-center py-16">
          <Users className="h-16 w-16 mx-auto text-muted-foreground/20 mb-4" />
          <h3 className="font-semibold text-lg mb-2">No clients found</h3>
          <p className="text-muted-foreground text-sm">
            {search ? "Try adjusting your search criteria" : "Start inviting clients to fill up your roster"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client: { _id: string; name: string; email: string }) => (
            <Card key={client._id} className="border-border/50 bg-card/80 hover:bg-accent/10 transition-colors group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                      <UserCircle className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{client.name}</h3>
                      <p className="text-sm text-muted-foreground">{client.email}</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex items-center gap-2">
                  <Badge variant="secondary" className="flex items-center gap-1.5 text-xs font-normal">
                    <Activity className="h-3 w-3 text-green-500" /> Active
                  </Badge>
                  <Button variant="outline" size="sm" className="w-full text-xs h-7 ml-auto cursor-pointer">
                    View Progress
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
