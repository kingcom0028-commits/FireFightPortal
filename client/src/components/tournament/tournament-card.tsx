import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Users, Trophy } from "lucide-react";
import { useState } from "react";
import { JoinTournamentModal } from "@/components/modals/join-tournament-modal";

interface TournamentCardProps {
  tournament: {
    id: string;
    name: string;
    mode: string;
    map?: string;
    entryFee: string;
    prizePool: string;
    status: string;
    startTime: string;
    maxTeams?: number;
  };
}

export function TournamentCard({ tournament }: TournamentCardProps) {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "live":
        return "bg-green-500/20 text-green-400";
      case "scheduled":
        return "bg-blue-500/20 text-blue-400";
      case "completed":
        return "bg-gray-500/20 text-gray-400";
      default:
        return "bg-purple-500/20 text-purple-400";
    }
  };

  const formatTimeUntilStart = (startTime: string) => {
    const start = new Date(startTime);
    const now = new Date();
    const diff = start.getTime() - now.getTime();

    if (diff <= 0) return "Started";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <>
      <Card className="tournament-card bg-card rounded-xl border border-border transition-all duration-300 hover:border-primary hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-1">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <Badge className={getStatusColor(tournament.status)} data-testid={`status-${tournament.status}`}>
              {tournament.status.toUpperCase()}
            </Badge>
            <span className="text-muted-foreground text-sm flex items-center">
              <Users className="w-4 h-4 mr-1" />
              {tournament.maxTeams || 100} teams
            </span>
          </div>
          
          <h3 className="text-xl font-semibold mb-2" data-testid={`tournament-name-${tournament.id}`}>
            {tournament.name}
          </h3>
          
          <p className="text-muted-foreground mb-4">
            {tournament.mode} {tournament.map && `• ${tournament.map}`}
          </p>
          
          <div className="space-y-3 mb-6">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Entry Fee</span>
              <span className="font-semibold text-primary" data-testid={`entry-fee-${tournament.id}`}>
                ₹{tournament.entryFee}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Prize Pool</span>
              <span className="font-semibold text-yellow-500" data-testid={`prize-pool-${tournament.id}`}>
                ₹{tournament.prizePool}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Starts In</span>
              <span className="font-semibold flex items-center" data-testid={`start-time-${tournament.id}`}>
                <Clock className="w-4 h-4 mr-1" />
                {formatTimeUntilStart(tournament.startTime)}
              </span>
            </div>
          </div>
          
          <Button 
            onClick={() => setIsJoinModalOpen(true)}
            className={`w-full transition-all ${
              tournament.status === "live" 
                ? "bg-gradient-to-r from-primary to-accent hover:opacity-90" 
                : "border border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            }`}
            disabled={tournament.status === "completed"}
            data-testid={`join-button-${tournament.id}`}
          >
            <Trophy className="w-4 h-4 mr-2" />
            {tournament.status === "completed" ? "Completed" : "Join Tournament"}
          </Button>
        </CardContent>
      </Card>

      <JoinTournamentModal
        tournament={tournament}
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />
    </>
  );
}
