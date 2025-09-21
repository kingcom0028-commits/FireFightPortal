import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { TournamentCard } from "@/components/tournament/tournament-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter } from "lucide-react";

export default function TournamentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const { data: tournaments, isLoading } = useQuery({
    queryKey: ["/api/tournaments"],
  });

  const filters = [
    { id: "all", label: "All" },
    { id: "live", label: "Live" },
    { id: "scheduled", label: "Upcoming" },
    { id: "completed", label: "Completed" },
  ];

  const filteredTournaments = tournaments?.filter((tournament: any) => {
    const matchesSearch = tournament.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tournament.mode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === "all" || tournament.status === selectedFilter;
    return matchesSearch && matchesFilter;
  }) || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Tournaments</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Join exciting Free Fire tournaments and compete for amazing prizes
          </p>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Search */}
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

          {/* Filter Buttons */}
          <div className="flex gap-2 flex-wrap">
            {filters.map((filter) => (
              <Button
                key={filter.id}
                variant={selectedFilter === filter.id ? "default" : "outline"}
                onClick={() => setSelectedFilter(filter.id)}
                className={selectedFilter === filter.id ? "bg-gradient-to-r from-primary to-accent" : ""}
                data-testid={`filter-${filter.id}`}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Tournament Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredTournaments.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="tournaments-grid">
            {filteredTournaments.map((tournament: any) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-xl font-semibold mb-2">No tournaments found</h3>
            <p className="text-muted-foreground">
              {searchTerm || selectedFilter !== "all"
                ? "Try adjusting your search or filters"
                : "New tournaments will appear here soon"}
            </p>
          </div>
        )}

        {/* Stats Section */}
        <div className="mt-16 grid md:grid-cols-4 gap-6">
          <div className="text-center p-6 bg-card rounded-xl border border-border">
            <div className="text-3xl font-bold text-primary mb-2" data-testid="total-tournaments">
              {tournaments?.length || 0}
            </div>
            <div className="text-muted-foreground">Total Tournaments</div>
          </div>
          <div className="text-center p-6 bg-card rounded-xl border border-border">
            <div className="text-3xl font-bold text-green-500 mb-2" data-testid="live-tournaments">
              {tournaments?.filter((t: any) => t.status === "live").length || 0}
            </div>
            <div className="text-muted-foreground">Live Now</div>
          </div>
          <div className="text-center p-6 bg-card rounded-xl border border-border">
            <div className="text-3xl font-bold text-blue-500 mb-2" data-testid="upcoming-tournaments">
              {tournaments?.filter((t: any) => t.status === "scheduled").length || 0}
            </div>
            <div className="text-muted-foreground">Upcoming</div>
          </div>
          <div className="text-center p-6 bg-card rounded-xl border border-border">
            <div className="text-3xl font-bold text-yellow-500 mb-2" data-testid="total-prize-pool">
              ₹{tournaments?.reduce((sum: number, t: any) => sum + parseFloat(t.prizePool), 0).toLocaleString() || 0}
            </div>
            <div className="text-muted-foreground">Total Prize Pool</div>
          </div>
        </div>
      </div>
    </div>
  );
}
