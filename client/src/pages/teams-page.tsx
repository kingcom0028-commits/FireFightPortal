import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/navbar";
import { TeamCard } from "@/components/team/team-card";
import { CreateTeamModal } from "@/components/modals/create-team-modal";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";

export default function TeamsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data: teams, isLoading } = useQuery({
    queryKey: ["/api/teams"],
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Teams</h1>
            <p className="text-muted-foreground">
              Manage your teams and invite players to join tournaments
            </p>
          </div>
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-gradient-to-r from-primary to-accent"
            data-testid="button-create-team"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Team
          </Button>
        </div>

        {/* Teams Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : teams && teams.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="teams-grid">
            {teams.map((team: any) => (
              <TeamCard key={team.id} team={team} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-6">
              <Users className="w-24 h-24 mx-auto text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-semibold mb-4">No teams yet</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Create your first team to start participating in tournaments. 
              You can invite up to 6 players to join your squad.
            </p>
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-gradient-to-r from-primary to-accent"
              data-testid="button-create-first-team"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Team
            </Button>
          </div>
        )}

        {/* Team Guidelines */}
        <div className="mt-16 bg-card rounded-xl p-8 border border-border">
          <h3 className="text-xl font-semibold mb-4">Team Guidelines</h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
            <div>
              <h4 className="font-semibold text-foreground mb-2">Team Composition</h4>
              <ul className="space-y-1">
                <li>• Maximum 6 players per team</li>
                <li>• Assign roles: Captain, Fragger, Sniper, Medic, Scout, Flex</li>
                <li>• Captain manages team settings and tournament entries</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-2">Tournament Rules</h4>
              <ul className="space-y-1">
                <li>• All team members must accept invitations</li>
                <li>• Teams can participate in multiple tournaments</li>
                <li>• Prize money is distributed among team members</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <CreateTeamModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}
