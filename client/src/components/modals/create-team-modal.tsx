
import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Upload, Plus, UserPlus, Copy, Edit, Trash2 } from "lucide-react";
import { AddPlayerModal } from "./add-player-modal";

interface Player {
  id: string;
  name: string;
  gameId: string;
  mobile: string;
  role: string;
  profilePic?: string;
}

interface CreateTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  team?: any; // For edit mode
}

const gameTypes = [
  "Free Fire",
  "BGMI",
  "CODM",
  "Valorant",
  "PUBG Mobile",
  "CS:GO"
];

const roles = [
  { value: "captain", label: "Captain", icon: "🎖️" },
  { value: "fragger", label: "Fragger", icon: "🔫" },
  { value: "sniper", label: "Sniper", icon: "🎯" },
  { value: "medic", label: "Medic", icon: "💊" },
  { value: "scout", label: "Scout", icon: "👟" },
  { value: "flex", label: "Flex", icon: "⚡" }
];

export function CreateTeamModal({ isOpen, onClose, team }: CreateTeamModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [teamName, setTeamName] = useState(team?.name || "");
  const [teamLogo, setTeamLogo] = useState(team?.logo || "");
  const [gameType, setGameType] = useState(team?.gameType || "");
  const [players, setPlayers] = useState<Player[]>(team?.players || []);
  const [isAddPlayerModalOpen, setIsAddPlayerModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [joinCode, setJoinCode] = useState(team?.joinCode || "");

  const createTeamMutation = useMutation({
    mutationFn: async () => {
      const teamData = {
        name: teamName,
        logo: teamLogo,
        gameType,
        players,
        joinCode: joinCode || Math.random().toString(36).substring(2, 8).toUpperCase()
      };

      const res = await apiRequest(
        team ? "PUT" : "POST", 
        team ? `/api/teams/${team.id}` : "/api/teams", 
        teamData
      );
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: team ? "Team updated successfully!" : "Team created successfully!",
        description: `Welcome to ${teamName}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
      resetForm();
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: team ? "Failed to update team" : "Failed to create team",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setTeamName("");
    setTeamLogo("");
    setGameType("");
    setPlayers([]);
    setJoinCode("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) {
      toast({
        title: "Team name required",
        description: "Please enter a team name",
        variant: "destructive",
      });
      return;
    }
    if (!gameType) {
      toast({
        title: "Game type required",
        description: "Please select a game type",
        variant: "destructive",
      });
      return;
    }
    if (players.length < 2) {
      toast({
        title: "Minimum players required",
        description: "A team must have at least 2 players",
        variant: "destructive",
      });
      return;
    }
    createTeamMutation.mutate();
  };

  const addPlayer = (player: Player) => {
    if (players.length >= 6) {
      toast({
        title: "Team full",
        description: "Maximum 6 players allowed per team",
        variant: "destructive",
      });
      return;
    }

    // Check for duplicate game ID or mobile
    const isDuplicate = players.some(p => 
      p.gameId === player.gameId || p.mobile === player.mobile
    );
    
    if (isDuplicate) {
      toast({
        title: "Duplicate player",
        description: "Player with this Game ID or mobile already exists",
        variant: "destructive",
      });
      return;
    }

    // Check for multiple captains
    if (player.role === "captain" && players.some(p => p.role === "captain")) {
      toast({
        title: "Captain already exists",
        description: "Only one captain is allowed per team",
        variant: "destructive",
      });
      return;
    }

    setPlayers([...players, { ...player, id: Date.now().toString() }]);
  };

  const updatePlayer = (playerId: string, updatedPlayer: Player) => {
    setPlayers(players.map(p => p.id === playerId ? { ...updatedPlayer, id: playerId } : p));
  };

  const removePlayer = (playerId: string) => {
    setPlayers(players.filter(p => p.id !== playerId));
  };

  const generateInviteLink = () => {
    const inviteCode = joinCode || Math.random().toString(36).substring(2, 8).toUpperCase();
    setJoinCode(inviteCode);
    const inviteLink = `${window.location.origin}/join-team/${inviteCode}`;
    navigator.clipboard.writeText(inviteLink);
    toast({
      title: "Invite link copied!",
      description: "Share this link with players to join your team",
    });
  };

  const copyJoinCode = () => {
    navigator.clipboard.writeText(joinCode);
    toast({
      title: "Join code copied!",
      description: "Share this code with players",
    });
  };

  const getRoleIcon = (role: string) => {
    return roles.find(r => r.value === role)?.icon || "👤";
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="create-team-modal">
          <DialogHeader>
            <DialogTitle>{team ? "Edit Team" : "Create Team"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Top Section - Logo and Team Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left side - Team Logo */}
              <div className="space-y-4">
                <Label>Team Logo</Label>
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-32 h-32 bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-border cursor-pointer hover:border-primary transition-colors">
                    {teamLogo ? (
                      <img src={teamLogo} alt="Team logo" className="w-30 h-30 rounded-lg object-cover" />
                    ) : (
                      <div className="text-center">
                        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Upload Logo</p>
                      </div>
                    )}
                  </div>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (e) => setTeamLogo(e.target?.result as string);
                        reader.readAsDataURL(file);
                      }
                    }}
                    data-testid="input-team-logo"
                    className="cursor-pointer"
                  />
                </div>
              </div>

              {/* Right side - Team Details */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="team-name">Team Name *</Label>
                  <Input
                    id="team-name"
                    placeholder="Enter team name"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    required
                    data-testid="input-team-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Game Type *</Label>
                  <Select value={gameType} onValueChange={setGameType}>
                    <SelectTrigger data-testid="select-game-type">
                      <SelectValue placeholder="Select game type" />
                    </SelectTrigger>
                    <SelectContent>
                      {gameTypes.map((game) => (
                        <SelectItem key={game} value={game}>
                          {game}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {joinCode && (
                  <div className="space-y-2">
                    <Label>Team Join Code</Label>
                    <div className="flex space-x-2">
                      <Input value={joinCode} readOnly />
                      <Button type="button" variant="outline" onClick={copyJoinCode}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddPlayerModalOpen(true)}
                data-testid="button-add-player"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Player
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={generateInviteLink}
                data-testid="button-invite-player"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Invite Player
              </Button>
            </div>

            {/* Members Section - 2x3 Grid */}
            <div className="space-y-4">
              <h4 className="font-semibold">Team Members ({players.length}/6)</h4>
              <div className="grid grid-cols-2 gap-4">
                {players.map((player) => (
                  <div
                    key={player.id}
                    className="bg-card border border-border rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center">
                            {player.profilePic ? (
                              <img src={player.profilePic} alt={player.name} className="w-10 h-10 rounded-full" />
                            ) : (
                              <span className="text-white font-bold">
                                {player.name.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="absolute -top-1 -right-1 text-lg">
                            {getRoleIcon(player.role)}
                          </div>
                        </div>
                        <div>
                          <h5 className="font-semibold text-sm">{player.name}</h5>
                          <p className="text-xs text-muted-foreground capitalize">{player.role}</p>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditingPlayer(player);
                            setIsAddPlayerModalOpen(true);
                          }}
                          className="h-8 w-8"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removePlayer(player.id)}
                          className="h-8 w-8 text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-xs space-y-1">
                      <p><span className="font-medium">Game ID:</span> {player.gameId}</p>
                      <p><span className="font-medium">Mobile:</span> {player.mobile}</p>
                    </div>
                  </div>
                ))}

                {/* Empty slots */}
                {Array.from({ length: 6 - players.length }).map((_, index) => (
                  <div
                    key={`empty-${index}`}
                    className="bg-muted border-2 border-dashed border-border rounded-lg p-4 flex items-center justify-center min-h-[120px]"
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setIsAddPlayerModalOpen(true)}
                      className="text-muted-foreground"
                    >
                      <Plus className="w-6 h-6" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Guidelines */}
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Team Guidelines</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Minimum 2 players, maximum 6 players required</li>
                <li>• Only one captain is allowed per team</li>
                <li>• Each player must have unique Game ID and mobile number</li>
                <li>• Assign roles to optimize team performance</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              <Button
                type="submit"
                disabled={createTeamMutation.isPending || !teamName.trim() || !gameType || players.length < 2}
                className="flex-1 bg-gradient-to-r from-primary to-accent"
                data-testid="button-create-team"
              >
                {createTeamMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {team ? "Update Team" : "Create Team"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                data-testid="button-cancel-create-team"
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AddPlayerModal
        isOpen={isAddPlayerModalOpen}
        onClose={() => {
          setIsAddPlayerModalOpen(false);
          setEditingPlayer(null);
        }}
        onAddPlayer={editingPlayer ? 
          (player) => updatePlayer(editingPlayer.id, player) : 
          addPlayer
        }
        existingPlayer={editingPlayer}
        existingPlayers={players}
      />
    </>
  );
}
