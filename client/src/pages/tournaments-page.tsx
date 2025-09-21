
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { TournamentCard } from "@/components/tournament/tournament-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  Calendar,
  Users,
  Trophy,
  Clock,
  DollarSign
} from "lucide-react";

export default function TournamentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [entryFeeFilter, setEntryFeeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("startTime");

  const { data: tournaments, isLoading } = useQuery({
    queryKey: ["/api/tournaments"],
  });

  const filters = [
    { id: "all", label: "All Status", color: "bg-gray-500/20 text-gray-400" },
    { id: "live", label: "Live Now", color: "bg-green-500/20 text-green-400" },
    { id: "scheduled", label: "Upcoming", color: "bg-blue-500/20 text-blue-400" },
    { id: "completed", label: "Completed", color: "bg-gray-500/20 text-gray-400" },
  ];

  const modes = [
    { id: "all", label: "All Modes" },
    { id: "Solo", label: "Solo" },
    { id: "Duo", label: "Duo" },
    { id: "Squad", label: "Squad" },
  ];

  const entryFeeRanges = [
    { id: "all", label: "All Entry Fees" },
    { id: "free", label: "Free (₹0)" },
    { id: "low", label: "Low (₹1-50)" },
    { id: "medium", label: "Medium (₹51-100)" },
    { id: "high", label: "High (₹100+)" },
  ];

  const filteredTournaments = tournaments?.filter((tournament: any) => {
    const matchesSearch = tournament.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tournament.mode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (tournament.map && tournament.map.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === "all" || tournament.status === statusFilter;
    const matchesMode = modeFilter === "all" || tournament.mode === modeFilter;
    
    let matchesEntryFee = true;
    const fee = parseFloat(tournament.entryFee);
    if (entryFeeFilter === "free") matchesEntryFee = fee === 0;
    else if (entryFeeFilter === "low") matchesEntryFee = fee > 0 && fee <= 50;
    else if (entryFeeFilter === "medium") matchesEntryFee = fee > 50 && fee <= 100;
    else if (entryFeeFilter === "high") matchesEntryFee = fee > 100;
    
    return matchesSearch && matchesStatus && matchesMode && matchesEntryFee;
  })?.sort((a: any, b: any) => {
    switch (sortBy) {
      case "startTime":
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      case "prizePool":
        return parseFloat(b.prizePool) - parseFloat(a.prizePool);
      case "entryFee":
        return parseFloat(a.entryFee) - parseFloat(b.entryFee);
      case "name":
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  }) || [];

  const liveTournaments = tournaments?.filter((t: any) => t.status === "live").length || 0;
  const upcomingTournaments = tournaments?.filter((t: any) => t.status === "scheduled").length || 0;
  const totalPrizePool = tournaments?.reduce((sum: number, t: any) => sum + parseFloat(t.prizePool), 0) || 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">🔥 Fire Fight Tournaments</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Join epic Free Fire tournaments, compete with the best players, and win amazing prizes!
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Trophy className="w-5 h-5 text-primary mr-2" />
                <span className="text-2xl font-bold" data-testid="total-tournaments">
                  {tournaments?.length || 0}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Total Tournaments</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Clock className="w-5 h-5 text-green-500 mr-2" />
                <span className="text-2xl font-bold text-green-500" data-testid="live-tournaments">
                  {liveTournaments}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Live Now</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Calendar className="w-5 h-5 text-blue-500 mr-2" />
                <span className="text-2xl font-bold text-blue-500" data-testid="upcoming-tournaments">
                  {upcomingTournaments}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Upcoming</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <DollarSign className="w-5 h-5 text-yellow-500 mr-2" />
                <span className="text-2xl font-bold text-yellow-500" data-testid="total-prize-pool">
                  ₹{totalPrizePool.toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Total Prizes</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search tournaments by name, mode, or map..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="search-tournaments"
                />
              </div>

              {/* Filter Controls */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    {filters.map(filter => (
                      <SelectItem key={filter.id} value={filter.id}>
                        {filter.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={modeFilter} onValueChange={setModeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Game Mode" />
                  </SelectTrigger>
                  <SelectContent>
                    {modes.map(mode => (
                      <SelectItem key={mode.id} value={mode.id}>
                        {mode.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={entryFeeFilter} onValueChange={setEntryFeeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Entry Fee" />
                  </SelectTrigger>
                  <SelectContent>
                    {entryFeeRanges.map(range => (
                      <SelectItem key={range.id} value={range.id}>
                        {range.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sort By" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="startTime">Start Time</SelectItem>
                    <SelectItem value="prizePool">Prize Pool</SelectItem>
                    <SelectItem value="entryFee">Entry Fee</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    setModeFilter("all");
                    setEntryFeeFilter("all");
                    setSortBy("startTime");
                  }}
                >
                  Clear All
                </Button>
              </div>

              {/* Active Filters Display */}
              <div className="flex flex-wrap gap-2">
                {statusFilter !== "all" && (
                  <Badge variant="secondary" className="text-xs">
                    Status: {filters.find(f => f.id === statusFilter)?.label}
                  </Badge>
                )}
                {modeFilter !== "all" && (
                  <Badge variant="secondary" className="text-xs">
                    Mode: {modeFilter}
                  </Badge>
                )}
                {entryFeeFilter !== "all" && (
                  <Badge variant="secondary" className="text-xs">
                    Entry: {entryFeeRanges.find(r => r.id === entryFeeFilter)?.label}
                  </Badge>
                )}
                {searchTerm && (
                  <Badge variant="secondary" className="text-xs">
                    Search: "{searchTerm}"
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tournament Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="h-80 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredTournaments.length > 0 ? (
          <>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                Tournaments ({filteredTournaments.length})
              </h2>
              <div className="text-sm text-muted-foreground">
                Showing {filteredTournaments.length} of {tournaments?.length || 0} tournaments
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="tournaments-grid">
              {filteredTournaments.map((tournament: any) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-xl font-semibold mb-2">No tournaments found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || statusFilter !== "all" || modeFilter !== "all" || entryFeeFilter !== "all"
                ? "Try adjusting your search or filters"
                : "New tournaments will appear here soon"}
            </p>
            <Button 
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
                setModeFilter("all");
                setEntryFeeFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
