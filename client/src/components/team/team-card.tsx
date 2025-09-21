
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  Users, 
  Crown, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Eye, 
  Copy, 
  Plus,
  Calendar,
  Trophy,
  Target,
  Zap
} from "lucide-react";
import { CreateTeamModal } from "@/components/modals/create-team-modal";
import { ViewTeamModal } from "@/components/modals/view-team-modal";
import { AddPlayerModal } from "@/components/modals/add-player-modal";

interface Player {
  id: string;
  name: string;
  gameId: string;
  mobile: string;
  role: string;
  profilePic?: string;
}

interface TeamCardProps {
  team: {
    id: string;
    name: string;
    logo?: string;
    gameType: string;
    captainId: string;
    maxPlayers: number;
    joinCode: string;
    players: Player[];
    stats?: {
      matchesPlayed: number;
      winRate: number;
      totalKills: number;
      rank?: number;
    };
    achievements?: string[];
    createdAt: string;
  };
}

const roles = [
  { value: "captain", label: "Captain", icon: "🎖️", color: "bg-yellow-500" },
  { value: "fragger", label: "Fragger", icon: "🔫", color: "bg-red-500" },
  { value: "sniper", label: "Sniper", icon: "🎯", color: "bg-blue-500" },
  { value: "medic", label: "Medic", icon: "💊", color: "bg-green-500" },
  { value: "scout", label: "Scout", icon: "👟", color: "bg-purple-500" },
  { value: "flex", label: "Flex", icon: "⚡", color: "bg-orange-500" }
];

export function TeamCard({ team }: TeamCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAddPlayerModalOpen, setIsAddPlayerModalOpen] = useState(false);

  const deleteTeamMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("DELETE", `/api/teams/${team.id}`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Team deleted successfully",
        description: `${team.name} has been removed`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete team",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const copyJoinCode = () => {
    navigator.clipboard.writeText(team.joinCode);
    toast({
      title: "Join code copied!",
      description: "Share this code with players to join your team",
    });
  };

  const getRoleData = (role: string) => {
    return roles.find(r => r.value === role) || roles[0];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const stats = team.stats || {
    matchesPlayed: 0,
    winRate: 0,
    totalKills: 0,
    rank: 0
  };

  return (
    <>
      <Card className="bg-card border border-border hover:border-primary transition-all duration-200 hover:shadow-lg">
        <CardHeader className="pb-3">
          {/* Top Section */}
          <div className="flex items-center justify-between mb-4">
            {/* Left - Team Info */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
                {team.logo ? (
                  <img src={team.logo} alt={team.name} className="w-10 h-10 rounded-lg object-cover" />
                ) : (
                  <span className="text-white font-bold text-lg">
                    {team.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <CardTitle className="text-lg" data-testid={`team-name-${team.id}`}>
                  {team.name}
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="text-xs">
                    {team.gameType}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Center - Join Code */}
            <div className="text-center">
              <div className="flex items-center space-x-2">
                <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                  {team.joinCode}
                </code>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={copyJoinCode}
                  className="h-8 w-8"
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Join Code</p>
            </div>

            {/* Right - Actions Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid={`team-menu-${team.id}`}>
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsEditModalOpen(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Team
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsViewModalOpen(true)}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Team
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Team
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Stats Section */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="space-y-1">
              <div className="text-lg font-bold text-primary" data-testid={`matches-played-${team.id}`}>
                {stats.matchesPlayed}
              </div>
              <div className="text-xs text-muted-foreground">Matches</div>
            </div>
            <div className="space-y-1">
              <div className="text-lg font-bold text-green-500" data-testid={`win-rate-${team.id}`}>
                {stats.winRate}%
              </div>
              <div className="text-xs text-muted-foreground">Win Rate</div>
            </div>
            <div className="space-y-1">
              <div className="text-lg font-bold text-orange-500" data-testid={`total-kills-${team.id}`}>
                {stats.totalKills}
              </div>
              <div className="text-xs text-muted-foreground">Kills</div>
            </div>
            <div className="space-y-1">
              <div className="text-lg font-bold text-purple-500" data-testid={`rank-${team.id}`}>
                #{stats.rank || 'NR'}
              </div>
              <div className="text-xs text-muted-foreground">Rank</div>
            </div>
          </div>

          {/* Members Section - Row of 6 slots */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">Team Members ({team.players.length}/6)</h4>
            <div className="grid grid-cols-6 gap-2">
              {/* Filled slots */}
              {team.players.map((player) => {
                const roleData = getRoleData(player.role);
                return (
                  <div
                    key={player.id}
                    className="relative group cursor-pointer"
                    title={`${player.name} (${roleData.label})`}
                  >
                    <div className="w-full aspect-square bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center relative">
                      {player.profilePic ? (
                        <img 
                          src={player.profilePic} 
                          alt={player.name} 
                          className="w-full h-full rounded-lg object-cover" 
                        />
                      ) : (
                        <span className="text-white font-bold text-sm">
                          {player.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div className="absolute -top-1 -right-1 text-xs">
                        {roleData.icon}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Empty slots */}
              {Array.from({ length: 6 - team.players.length }).map((_, index) => (
                <div
                  key={`empty-${index}`}
                  className="w-full aspect-square bg-muted border-2 border-dashed border-border rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors"
                  onClick={() => setIsAddPlayerModalOpen(true)}
                >
                  <Plus className="w-4 h-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          {team.achievements && team.achievements.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Recent Achievements</h4>
              <div className="flex flex-wrap gap-1">
                {team.achievements.slice(0, 2).map((achievement, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    <Trophy className="w-3 h-3 mr-1" />
                    {achievement}
                  </Badge>
                ))}
                {team.achievements.length > 2 && (
                  <Badge variant="outline" className="text-xs">
                    +{team.achievements.length - 2} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span>{formatDate(team.createdAt)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Crown className="w-4 h-4 text-yellow-500" />
              <span className="text-xs text-muted-foreground">Captain</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <CreateTeamModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        team={team}
      />

      <ViewTeamModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        team={team}
      />

      <AddPlayerModal
        isOpen={isAddPlayerModalOpen}
        onClose={() => setIsAddPlayerModalOpen(false)}
        onAddPlayer={(player) => {
          // This would need to be implemented to update the team
          console.log("Add player to team:", player);
        }}
        existingPlayers={team.players}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{team.name}"? This action cannot be undone.
              All team data, including player information and tournament history, will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTeamMutation.mutate()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Team
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
