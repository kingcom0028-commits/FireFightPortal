import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Crown, Edit, Trash2 } from "lucide-react";

interface TeamCardProps {
  team: {
    id: string;
    name: string;
    logo?: string;
    captainId: string;
    maxPlayers: number;
    achievements?: string[];
  };
}

export function TeamCard({ team }: TeamCardProps) {
  return (
    <Card className="bg-card border border-border hover:border-primary transition-colors">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
              {team.logo ? (
                <img src={team.logo} alt={team.name} className="w-10 h-10 rounded-lg" />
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
                <Crown className="w-4 h-4 text-yellow-500" />
                <span className="text-sm text-muted-foreground">Captain</span>
              </div>
            </div>
          </div>
          <div className="flex space-x-1">
            <Button variant="ghost" size="icon" data-testid={`edit-team-${team.id}`}>
              <Edit className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" data-testid={`delete-team-${team.id}`}>
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Team Stats */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span data-testid={`team-members-${team.id}`}>4/{team.maxPlayers} members</span>
          </div>
          <Badge variant="secondary" data-testid={`team-wins-${team.id}`}>
            12 wins
          </Badge>
        </div>

        {/* Member Roles */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Team Members</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">C</span>
              </div>
              <span>Captain</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">F</span>
              </div>
              <span>Fragger</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">S</span>
              </div>
              <span>Sniper</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">M</span>
              </div>
              <span>Medic</span>
            </div>
          </div>
        </div>

        {/* Achievements */}
        {team.achievements && team.achievements.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">Recent Achievements</h4>
            <div className="flex flex-wrap gap-1">
              {team.achievements.slice(0, 2).map((achievement, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {achievement}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-2 pt-2">
          <Button size="sm" className="flex-1" data-testid={`invite-player-${team.id}`}>
            Invite Player
          </Button>
          <Button size="sm" variant="outline" className="flex-1" data-testid={`manage-team-${team.id}`}>
            Manage
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
