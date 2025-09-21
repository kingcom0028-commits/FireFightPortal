
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Copy, 
  Crown, 
  Trophy, 
  Target, 
  Zap, 
  Calendar,
  Users,
  Share2
} from "lucide-react";

interface Player {
  id: string;
  name: string;
  gameId: string;
  mobile: string;
  role: string;
  profilePic?: string;
}

interface ViewTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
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

export function ViewTeamModal({ isOpen, onClose, team }: ViewTeamModalProps) {
  const { toast } = useToast();

  const copyJoinCode = () => {
    navigator.clipboard.writeText(team.joinCode);
    toast({
      title: "Join code copied!",
      description: "Share this code with players to join your team",
    });
  };

  const shareInviteLink = () => {
    const inviteLink = `${window.location.origin}/join-team/${team.joinCode}`;
    navigator.clipboard.writeText(inviteLink);
    toast({
      title: "Invite link copied!",
      description: "Share this link with players to join your team",
    });
  };

  const getRoleData = (role: string) => {
    return roles.find(r => r.value === role) || roles[0];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="view-team-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl">Team Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Team Header */}
          <div className="flex items-center justify-between p-6 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg border">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-xl flex items-center justify-center">
                {team.logo ? (
                  <img src={team.logo} alt={team.name} className="w-14 h-14 rounded-xl object-cover" />
                ) : (
                  <span className="text-white font-bold text-2xl">
                    {team.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{team.name}</h2>
                <div className="flex items-center space-x-3 mt-1">
                  <Badge variant="outline">{team.gameType}</Badge>
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>Created {formatDate(team.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="flex items-center space-x-2 mb-2">
                <code className="bg-background px-3 py-2 rounded-lg border text-lg font-mono">
                  {team.joinCode}
                </code>
                <Button variant="outline" size="icon" onClick={copyJoinCode}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <Button variant="outline" size="sm" onClick={shareInviteLink}>
                <Share2 className="w-4 h-4 mr-2" />
                Share Invite
              </Button>
            </div>
          </div>

          {/* Team Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary mb-1">{stats.matchesPlayed}</div>
                <div className="text-sm text-muted-foreground">Matches Played</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-500 mb-1">{stats.winRate}%</div>
                <div className="text-sm text-muted-foreground">Win Rate</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-500 mb-1">{stats.totalKills}</div>
                <div className="text-sm text-muted-foreground">Total Kills</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-500 mb-1">#{stats.rank || 'NR'}</div>
                <div className="text-sm text-muted-foreground">Global Rank</div>
              </CardContent>
            </Card>
          </div>

          {/* Team Members */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Team Members ({team.players.length}/{team.maxPlayers})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {team.players.map((player) => {
                  const roleData = getRoleData(player.role);
                  return (
                    <div
                      key={player.id}
                      className="flex items-center space-x-3 p-3 border rounded-lg"
                    >
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center">
                          {player.profilePic ? (
                            <img 
                              src={player.profilePic} 
                              alt={player.name} 
                              className="w-10 h-10 rounded-full object-cover" 
                            />
                          ) : (
                            <span className="text-white font-bold">
                              {player.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="absolute -top-1 -right-1 text-lg">
                          {roleData.icon}
                        </div>
                        {player.role === "captain" && (
                          <Crown className="absolute -bottom-1 -right-1 w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{player.name}</h4>
                        <p className="text-sm text-muted-foreground capitalize">
                          {roleData.label}
                        </p>
                        <div className="text-xs space-y-1 mt-1">
                          <p><span className="font-medium">Game ID:</span> {player.gameId}</p>
                          <p><span className="font-medium">Mobile:</span> {player.mobile}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Empty slots */}
                {Array.from({ length: team.maxPlayers - team.players.length }).map((_, index) => (
                  <div
                    key={`empty-${index}`}
                    className="flex items-center justify-center p-6 border-2 border-dashed border-border rounded-lg text-muted-foreground"
                  >
                    <div className="text-center">
                      <Users className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-sm">Empty Slot</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          {team.achievements && team.achievements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5" />
                  <span>Achievements</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {team.achievements.map((achievement, index) => (
                    <Badge key={index} variant="outline" className="p-2 justify-start">
                      <Trophy className="w-4 h-4 mr-2" />
                      {achievement}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tournament History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-5 h-5" />
                <span>Tournament History</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Target className="w-12 h-12 mx-auto mb-4" />
                <p>No tournament history available</p>
                <p className="text-sm">Join tournaments to build your team's legacy!</p>
              </div>
            </CardContent>
          </Card>

          {/* Close Button */}
          <div className="flex justify-end">
            <Button onClick={onClose} variant="outline">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
