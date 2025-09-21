import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Loader2, Upload } from "lucide-react";

interface CreateTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateTeamModal({ isOpen, onClose }: CreateTeamModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [teamName, setTeamName] = useState("");
  const [teamLogo, setTeamLogo] = useState("");

  const createTeamMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/teams", {
        name: teamName,
        logo: teamLogo,
      });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Team created successfully!",
        description: `Welcome to ${teamName}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/teams"] });
      setTeamName("");
      setTeamLogo("");
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create team",
        description: error.message,
        variant: "destructive",
      });
    },
  });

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
    createTeamMutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg" data-testid="create-team-modal">
        <DialogHeader>
          <DialogTitle>Create Team</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Team Name */}
          <div className="space-y-2">
            <Label htmlFor="team-name">Team Name</Label>
            <Input
              id="team-name"
              placeholder="Enter team name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              required
              data-testid="input-team-name"
            />
          </div>

          {/* Team Logo */}
          <div className="space-y-2">
            <Label>Team Logo</Label>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-border">
                {teamLogo ? (
                  <img src={teamLogo} alt="Team logo" className="w-14 h-14 rounded-lg object-cover" />
                ) : (
                  <Upload className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <Input
                  placeholder="Logo URL (optional)"
                  value={teamLogo}
                  onChange={(e) => setTeamLogo(e.target.value)}
                  data-testid="input-team-logo"
                />
                <p className="text-xs text-muted-foreground">
                  Enter a URL to your team logo or leave empty for default
                </p>
              </div>
            </div>
          </div>

          {/* Team Guidelines */}
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Team Guidelines</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• You will be the team captain</li>
              <li>• You can invite up to 5 more players</li>
              <li>• Assign roles to optimize team performance</li>
              <li>• Manage tournament entries and prize distribution</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <Button
              type="submit"
              disabled={createTeamMutation.isPending || !teamName.trim()}
              className="flex-1 bg-gradient-to-r from-primary to-accent"
              data-testid="button-create-team"
            >
              {createTeamMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Team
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
  );
}
