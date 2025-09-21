
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Trophy, 
  Search, 
  Plus, 
  Edit, 
  Eye,
  Calendar,
  Users,
  DollarSign,
  Play,
  Pause,
  Square,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";
import { Redirect } from "wouter";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function TournamentsManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState<any>(null);

  // Redirect non-admin users
  if (user?.role !== "admin") {
    return <Redirect to="/" />;
  }

  const { data: tournaments, isLoading } = useQuery({
    queryKey: ["/api/tournaments"],
  });

  const { data: adminStats } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  const createTournamentMutation = useMutation({
    mutationFn: async (tournamentData: any) => {
      const res = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tournamentData),
      });
      if (!res.ok) throw new Error("Failed to create tournament");
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Tournament Created",
        description: "New tournament has been created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      setShowCreateModal(false);
    },
  });

  const filteredTournaments = tournaments?.filter((tournament: any) => {
    const matchesSearch = tournament.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || tournament.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge className="bg-blue-500/20 text-blue-400"><Clock className="w-3 h-3 mr-1" />Scheduled</Badge>;
      case "live":
        return <Badge className="bg-green-500/20 text-green-400"><Play className="w-3 h-3 mr-1" />Live</Badge>;
      case "completed":
        return <Badge className="bg-gray-500/20 text-gray-400"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      case "cancelled":
        return <Badge className="bg-red-500/20 text-red-400"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const CreateTournamentForm = () => {
    const [formData, setFormData] = useState({
      name: "",
      mode: "Squad",
      map: "",
      entryFee: "",
      prizePool: "",
      maxTeams: 32,
      startTime: "",
      rules: ""
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      createTournamentMutation.mutate(formData);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Tournament Name</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Fire Fight Championship"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Mode</label>
            <Select value={formData.mode} onValueChange={(value) => setFormData({ ...formData, mode: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Solo">Solo</SelectItem>
                <SelectItem value="Duo">Duo</SelectItem>
                <SelectItem value="Squad">Squad</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Entry Fee (₹)</label>
            <Input
              value={formData.entryFee}
              onChange={(e) => setFormData({ ...formData, entryFee: e.target.value })}
              placeholder="50"
              type="number"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Prize Pool (₹)</label>
            <Input
              value={formData.prizePool}
              onChange={(e) => setFormData({ ...formData, prizePool: e.target.value })}
              placeholder="1000"
              type="number"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Max Teams</label>
            <Input
              value={formData.maxTeams}
              onChange={(e) => setFormData({ ...formData, maxTeams: parseInt(e.target.value) })}
              placeholder="32"
              type="number"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Start Time</label>
            <Input
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              type="datetime-local"
              required
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Map (Optional)</label>
          <Input
            value={formData.map}
            onChange={(e) => setFormData({ ...formData, map: e.target.value })}
            placeholder="Bermuda, Kalahari, etc."
          />
        </div>
        <div>
          <label className="text-sm font-medium">Rules & Instructions</label>
          <Textarea
            value={formData.rules}
            onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
            placeholder="Tournament rules and guidelines..."
            rows={4}
          />
        </div>
        <div className="flex justify-end space-x-2">
          <Button variant="outline" type="button" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={createTournamentMutation.isPending}>
            {createTournamentMutation.isPending ? "Creating..." : "Create Tournament"}
          </Button>
        </div>
      </form>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Tournaments Management</h1>
            <p className="text-muted-foreground">
              Create and manage all tournaments
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={async () => {
                try {
                  const response = await fetch("/api/create-sample-data", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" }
                  });
                  if (response.ok) {
                    toast({
                      title: "Sample Data Created",
                      description: "Sample tournaments have been added successfully",
                    });
                    queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
                  }
                } catch (error) {
                  toast({
                    title: "Error",
                    description: "Failed to create sample data",
                    variant: "destructive",
                  });
                }
              }}
            >
              Add Sample Data
            </Button>
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-primary to-accent">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Tournament
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Tournament</DialogTitle>
                <DialogDescription>
                  Fill in the details to create a new tournament
                </DialogDescription>
              </DialogHeader>
              <CreateTournamentForm />
            </DialogContent>
          </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground">Total Tournaments</p>
                  <h3 className="text-3xl font-bold">{adminStats?.totalTournaments || tournaments?.length || 0}</h3>
                </div>
                <Trophy className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground">Live Now</p>
                  <h3 className="text-3xl font-bold">{tournaments?.filter((t: any) => t.status === "live").length || 0}</h3>
                </div>
                <Play className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground">Scheduled</p>
                  <h3 className="text-3xl font-bold">{tournaments?.filter((t: any) => t.status === "scheduled").length || 0}</h3>
                </div>
                <Clock className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground">Total Prize Pool</p>
                  <h3 className="text-3xl font-bold">₹{tournaments?.reduce((sum: number, t: any) => sum + parseFloat(t.prizePool || "0"), 0).toLocaleString() || "0"}</h3>
                </div>
                <DollarSign className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tournaments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="live">Live</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tournaments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Tournaments ({filteredTournaments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading tournaments...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tournament</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Entry Fee</TableHead>
                    <TableHead>Prize Pool</TableHead>
                    <TableHead>Participants</TableHead>
                    <TableHead>Start Time</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTournaments.map((tournament: any) => (
                    <TableRow key={tournament.id}>
                      <TableCell>
                        <div>
                          <div className="font-semibold">{tournament.name}</div>
                          {tournament.map && (
                            <div className="text-sm text-muted-foreground">Map: {tournament.map}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{tournament.mode}</Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(tournament.status)}</TableCell>
                      <TableCell>₹{tournament.entryFee}</TableCell>
                      <TableCell>₹{tournament.prizePool}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Users className="w-3 h-3 mr-1" />
                          {tournament.registrations || 0}/{tournament.maxTeams || "∞"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(tournament.startTime).toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          {tournament.status === "scheduled" && (
                            <Button variant="ghost" size="sm" className="text-green-400">
                              <Play className="w-4 h-4" />
                            </Button>
                          )}
                          {tournament.status === "live" && (
                            <Button variant="ghost" size="sm" className="text-red-400">
                              <Square className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
