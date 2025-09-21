import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Trophy, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Calendar,
  Users,
  DollarSign,
  Search,
  Filter
} from "lucide-react";
import { Redirect } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function TournamentsManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [tournamentForm, setTournamentForm] = useState({
    name: "",
    mode: "",
    map: "",
    entryFee: "",
    prizePool: "",
    maxTeams: 100,
    startTime: "",
    rules: "",
  });

  // Redirect non-admin users
  if (user?.role !== "admin") {
    return <Redirect to="/" />;
  }

  const { data: tournaments, isLoading } = useQuery({
    queryKey: ["/api/tournaments"],
  });

  const createTournamentMutation = useMutation({
    mutationFn: async (tournamentData: any) => {
      const res = await apiRequest("POST", "/api/tournaments", tournamentData);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Tournament created successfully!",
        description: "The tournament has been added to the platform",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      setIsCreateModalOpen(false);
      setTournamentForm({
        name: "",
        mode: "",
        map: "",
        entryFee: "",
        prizePool: "",
        maxTeams: 100,
        startTime: "",
        rules: "",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create tournament",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCreateTournament = () => {
    if (!tournamentForm.name || !tournamentForm.mode || !tournamentForm.entryFee || !tournamentForm.prizePool) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createTournamentMutation.mutate(tournamentForm);
  };

  const filteredTournaments = tournaments?.filter((tournament: any) => {
    const matchesSearch = tournament.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tournament.mode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || tournament.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "live":
        return <Badge className="bg-green-500/20 text-green-400">Live</Badge>;
      case "scheduled":
        return <Badge className="bg-blue-500/20 text-blue-400">Scheduled</Badge>;
      case "completed":
        return <Badge className="bg-gray-500/20 text-gray-400">Completed</Badge>;
      case "cancelled":
        return <Badge className="bg-red-500/20 text-red-400">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Tournament Management</h1>
            <p className="text-muted-foreground">
              Create and manage tournaments on the platform
            </p>
          </div>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-accent" data-testid="button-create-tournament">
                <Plus className="w-4 h-4 mr-2" />
                Create Tournament
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl" data-testid="create-tournament-modal">
              <DialogHeader>
                <DialogTitle>Create New Tournament</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tournament-name">Tournament Name *</Label>
                    <Input
                      id="tournament-name"
                      placeholder="Enter tournament name"
                      value={tournamentForm.name}
                      onChange={(e) => setTournamentForm({...tournamentForm, name: e.target.value})}
                      data-testid="input-tournament-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Game Mode *</Label>
                    <Select 
                      value={tournamentForm.mode} 
                      onValueChange={(value) => setTournamentForm({...tournamentForm, mode: value})}
                    >
                      <SelectTrigger data-testid="select-game-mode">
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="battle_royale">Battle Royale</SelectItem>
                        <SelectItem value="clash_squad">Clash Squad</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="map">Map</Label>
                    <Select 
                      value={tournamentForm.map} 
                      onValueChange={(value) => setTournamentForm({...tournamentForm, map: value})}
                    >
                      <SelectTrigger data-testid="select-map">
                        <SelectValue placeholder="Select map" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bermuda">Bermuda</SelectItem>
                        <SelectItem value="purgatory">Purgatory</SelectItem>
                        <SelectItem value="kalahari">Kalahari</SelectItem>
                        <SelectItem value="alpine">Alpine</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="max-teams">Max Teams</Label>
                    <Input
                      id="max-teams"
                      type="number"
                      placeholder="100"
                      value={tournamentForm.maxTeams}
                      onChange={(e) => setTournamentForm({...tournamentForm, maxTeams: parseInt(e.target.value) || 100})}
                      data-testid="input-max-teams"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="entry-fee">Entry Fee (₹) *</Label>
                    <Input
                      id="entry-fee"
                      type="number"
                      placeholder="100"
                      value={tournamentForm.entryFee}
                      onChange={(e) => setTournamentForm({...tournamentForm, entryFee: e.target.value})}
                      data-testid="input-entry-fee"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prize-pool">Prize Pool (₹) *</Label>
                    <Input
                      id="prize-pool"
                      type="number"
                      placeholder="10000"
                      value={tournamentForm.prizePool}
                      onChange={(e) => setTournamentForm({...tournamentForm, prizePool: e.target.value})}
                      data-testid="input-prize-pool"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="start-time">Start Time</Label>
                  <Input
                    id="start-time"
                    type="datetime-local"
                    value={tournamentForm.startTime}
                    onChange={(e) => setTournamentForm({...tournamentForm, startTime: e.target.value})}
                    data-testid="input-start-time"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rules">Rules & Description</Label>
                  <Textarea
                    id="rules"
                    placeholder="Tournament rules and description..."
                    value={tournamentForm.rules}
                    onChange={(e) => setTournamentForm({...tournamentForm, rules: e.target.value})}
                    rows={3}
                    data-testid="textarea-rules"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <Button
                    onClick={handleCreateTournament}
                    disabled={createTournamentMutation.isPending}
                    className="flex-1 bg-gradient-to-r from-primary to-accent"
                    data-testid="button-save-tournament"
                  >
                    Create Tournament
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateModalOpen(false)}
                    data-testid="button-cancel-tournament"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search tournaments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="search-tournaments"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48" data-testid="filter-status">
                  <SelectValue placeholder="Filter by status" />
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
            <CardTitle className="flex items-center">
              <Trophy className="w-5 h-5 mr-2" />
              All Tournaments ({filteredTournaments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                ))}
              </div>
            ) : filteredTournaments.length > 0 ? (
              <div className="space-y-4">
                {filteredTournaments.map((tournament: any) => (
                  <div 
                    key={tournament.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`tournament-row-${tournament.id}`}
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
                        <Trophy className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{tournament.name}</h3>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(tournament.startTime).toLocaleDateString()}
                          </span>
                          <span className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {tournament.maxTeams} teams max
                          </span>
                          <span className="flex items-center">
                            <DollarSign className="w-4 h-4 mr-1" />
                            ₹{tournament.prizePool} prize
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="mb-2">{getStatusBadge(tournament.status)}</div>
                        <div className="text-sm text-muted-foreground">
                          Entry: ₹{tournament.entryFee}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <Button variant="ghost" size="sm" data-testid={`view-tournament-${tournament.id}`}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" data-testid={`edit-tournament-${tournament.id}`}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" data-testid={`delete-tournament-${tournament.id}`}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No tournaments found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || statusFilter !== "all" 
                    ? "Try adjusting your search or filters" 
                    : "Create your first tournament to get started"}
                </p>
                <Button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-gradient-to-r from-primary to-accent"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Tournament
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
