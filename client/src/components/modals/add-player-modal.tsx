
import { useState, useEffect } from "react";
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
import { Upload } from "lucide-react";

interface Player {
  id: string;
  name: string;
  gameId: string;
  mobile: string;
  role: string;
  profilePic?: string;
}

interface AddPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPlayer: (player: Player) => void;
  existingPlayer?: Player | null;
  existingPlayers: Player[];
}

const roles = [
  { value: "captain", label: "Captain", icon: "🎖️" },
  { value: "fragger", label: "Fragger", icon: "🔫" },
  { value: "sniper", label: "Sniper", icon: "🎯" },
  { value: "medic", label: "Medic", icon: "💊" },
  { value: "scout", label: "Scout", icon: "👟" },
  { value: "flex", label: "Flex", icon: "⚡" }
];

export function AddPlayerModal({ 
  isOpen, 
  onClose, 
  onAddPlayer, 
  existingPlayer, 
  existingPlayers 
}: AddPlayerModalProps) {
  const { toast } = useToast();
  const [playerData, setPlayerData] = useState({
    name: "",
    gameId: "",
    mobile: "",
    role: "",
    profilePic: ""
  });

  useEffect(() => {
    if (existingPlayer) {
      setPlayerData({
        name: existingPlayer.name,
        gameId: existingPlayer.gameId,
        mobile: existingPlayer.mobile,
        role: existingPlayer.role,
        profilePic: existingPlayer.profilePic || ""
      });
    } else {
      setPlayerData({
        name: "",
        gameId: "",
        mobile: "",
        role: "",
        profilePic: ""
      });
    }
  }, [existingPlayer, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!playerData.name.trim() || !playerData.gameId.trim() || !playerData.mobile.trim() || !playerData.role) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Validate mobile number format
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(playerData.mobile)) {
      toast({
        title: "Invalid mobile number",
        description: "Please enter a valid 10-digit mobile number",
        variant: "destructive",
      });
      return;
    }

    // Check for duplicates (excluding current player if editing)
    const otherPlayers = existingPlayer 
      ? existingPlayers.filter(p => p.id !== existingPlayer.id)
      : existingPlayers;

    const isDuplicateGameId = otherPlayers.some(p => p.gameId === playerData.gameId);
    const isDuplicateMobile = otherPlayers.some(p => p.mobile === playerData.mobile);

    if (isDuplicateGameId) {
      toast({
        title: "Duplicate Game ID",
        description: "A player with this Game ID already exists",
        variant: "destructive",
      });
      return;
    }

    if (isDuplicateMobile) {
      toast({
        title: "Duplicate Mobile Number",
        description: "A player with this mobile number already exists",
        variant: "destructive",
      });
      return;
    }

    // Check for multiple captains (excluding current player if editing)
    if (playerData.role === "captain" && otherPlayers.some(p => p.role === "captain")) {
      toast({
        title: "Captain already exists",
        description: "Only one captain is allowed per team",
        variant: "destructive",
      });
      return;
    }

    onAddPlayer({
      id: existingPlayer?.id || Date.now().toString(),
      ...playerData
    });

    toast({
      title: existingPlayer ? "Player updated!" : "Player added!",
      description: `${playerData.name} has been ${existingPlayer ? 'updated' : 'added'} to the team`,
    });

    onClose();
  };

  const handleClose = () => {
    setPlayerData({
      name: "",
      gameId: "",
      mobile: "",
      role: "",
      profilePic: ""
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" data-testid="add-player-modal">
        <DialogHeader>
          <DialogTitle>{existingPlayer ? "Edit Player" : "Add Player"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Profile Picture */}
          <div className="space-y-2">
            <Label>Profile Picture</Label>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center border-2 border-dashed border-border cursor-pointer hover:border-primary transition-colors">
                {playerData.profilePic ? (
                  <img 
                    src={playerData.profilePic} 
                    alt="Profile" 
                    className="w-14 h-14 rounded-full object-cover" 
                  />
                ) : (
                  <div className="text-center">
                    <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
                    <p className="text-xs text-muted-foreground">Upload</p>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (e) => setPlayerData({ ...playerData, profilePic: e.target?.result as string });
                      reader.readAsDataURL(file);
                    }
                  }}
                  data-testid="input-profile-pic"
                  className="cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Player Name */}
          <div className="space-y-2">
            <Label htmlFor="player-name">Player Name *</Label>
            <Input
              id="player-name"
              placeholder="Enter player name"
              value={playerData.name}
              onChange={(e) => setPlayerData({ ...playerData, name: e.target.value })}
              required
              data-testid="input-player-name"
            />
          </div>

          {/* Role and Game ID in one row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Role *</Label>
              <Select 
                value={playerData.role} 
                onValueChange={(value) => setPlayerData({ ...playerData, role: value })}
              >
                <SelectTrigger data-testid="select-player-role">
                  <SelectValue placeholder="Select player role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem 
                      key={role.value} 
                      value={role.value}
                      disabled={role.value === "captain" && existingPlayers.some(p => 
                        p.role === "captain" && p.id !== existingPlayer?.id
                      )}
                    >
                      <div className="flex items-center space-x-2">
                        <span>{role.icon}</span>
                        <span>{role.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="game-id">Game ID *</Label>
              <Input
                id="game-id"
                placeholder="Enter game ID"
                value={playerData.gameId}
                onChange={(e) => setPlayerData({ ...playerData, gameId: e.target.value })}
                required
                data-testid="input-game-id"
              />
            </div>
          </div>

          {/* Mobile Number */}
          <div className="space-y-2">
            <Label htmlFor="mobile">Mobile Number *</Label>
            <Input
              id="mobile"
              type="tel"
              placeholder="Enter 10-digit mobile number"
              value={playerData.mobile}
              onChange={(e) => setPlayerData({ ...playerData, mobile: e.target.value })}
              required
              maxLength={10}
              data-testid="input-mobile"
            />
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-primary to-accent"
              data-testid="button-save-player"
            >
              {existingPlayer ? "Update Player" : "Add Player"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-testid="button-cancel-player"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
