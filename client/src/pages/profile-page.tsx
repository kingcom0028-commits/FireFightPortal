import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  User, 
  Edit, 
  Trophy, 
  Target, 
  Share, 
  Copy,
  Gamepad2,
  Mail,
  Calendar,
  Award
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    username: user?.username || "",
    email: user?.email || "",
    gameId: user?.gameId || "",
  });

  const { data: userStats } = useQuery({
    queryKey: ["/api/user/stats"],
    enabled: !!user,
  });

  const { data: teams } = useQuery({
    queryKey: ["/api/teams"],
    enabled: !!user,
  });

  const handleSaveProfile = () => {
    // TODO: Implement profile update API call
    toast({
      title: "Profile updated",
      description: "Your profile has been saved successfully",
    });
    setIsEditing(false);
  };

  const copyReferralCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      toast({
        title: "Referral code copied!",
        description: "Share it with friends to earn rewards",
      });
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-center space-x-6">
              <Avatar className="w-24 h-24">
                <AvatarFallback className="bg-gradient-to-r from-primary to-accent text-white text-2xl">
                  {getInitials(user.username || "User")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2" data-testid="profile-username">
                  {user.username}
                </h1>
                <div className="flex items-center space-x-4 text-muted-foreground mb-4">
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    <span data-testid="profile-email">{user.email}</span>
                  </div>
                  {user.gameId && (
                    <div className="flex items-center">
                      <Gamepad2 className="w-4 h-4 mr-2" />
                      <span data-testid="profile-game-id">{user.gameId}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-4">
                  <Badge variant="secondary" className="flex items-center">
                    <Trophy className="w-4 h-4 mr-1" />
                    Global Rank #{userStats?.rank || "Unranked"}
                  </Badge>
                  <Badge variant="outline" className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Joined Dec 2024
                  </Badge>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => setIsEditing(!isEditing)}
                data-testid="button-edit-profile"
              >
                <Edit className="w-4 h-4 mr-2" />
                {isEditing ? "Cancel" : "Edit Profile"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="stats" data-testid="tab-stats">Stats</TabsTrigger>
            <TabsTrigger value="teams" data-testid="tab-teams">Teams</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                  <div className="text-2xl font-bold" data-testid="overview-wins">
                    {userStats?.wins || 0}
                  </div>
                  <div className="text-muted-foreground text-sm">Tournament Wins</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Target className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <div className="text-2xl font-bold" data-testid="overview-rank">
                    #{userStats?.rank || "?"}
                  </div>
                  <div className="text-muted-foreground text-sm">Global Rank</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Award className="w-8 h-8 mx-auto mb-2 text-accent" />
                  <div className="text-2xl font-bold" data-testid="overview-earnings">
                    ₹{userStats?.earnings || 0}
                  </div>
                  <div className="text-muted-foreground text-sm">Total Earnings</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <User className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold" data-testid="overview-teams">
                    {teams?.length || 0}
                  </div>
                  <div className="text-muted-foreground text-sm">Teams Joined</div>
                </CardContent>
              </Card>
            </div>

            {/* Referral Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Share className="w-5 h-5 mr-2" />
                  Referral Program
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <Label htmlFor="referral-code">Your Referral Code</Label>
                    <div className="flex mt-2">
                      <Input
                        id="referral-code"
                        value={user.referralCode || ""}
                        readOnly
                        className="font-mono"
                        data-testid="referral-code-input"
                      />
                      <Button
                        variant="outline"
                        onClick={copyReferralCode}
                        className="ml-2"
                        data-testid="button-copy-referral"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Share this code with friends to earn bonus rewards when they join tournaments
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Win Rate</span>
                    <span className="font-semibold" data-testid="stat-win-rate">
                      {userStats?.wins ? Math.round((userStats.wins / 50) * 100) : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Matches</span>
                    <span className="font-semibold" data-testid="stat-total-matches">50</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Average Rank</span>
                    <span className="font-semibold" data-testid="stat-avg-rank">#3.2</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Best Rank</span>
                    <span className="font-semibold text-yellow-500" data-testid="stat-best-rank">#1</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Achievement Progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">First Victory</span>
                      <Badge variant="secondary">Completed</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full w-full"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Win 10 Tournaments</span>
                      <Badge variant="outline">{userStats?.wins || 0}/10</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-accent h-2 rounded-full" 
                        style={{ width: `${Math.min(((userStats?.wins || 0) / 10) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="teams" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Teams</CardTitle>
              </CardHeader>
              <CardContent>
                {teams && teams.length > 0 ? (
                  <div className="space-y-4">
                    {teams.map((team: any) => (
                      <div 
                        key={team.id} 
                        className="flex items-center justify-between p-4 border rounded-lg"
                        data-testid={`team-item-${team.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarFallback className="bg-gradient-to-r from-primary to-accent text-white">
                              {getInitials(team.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="font-semibold">{team.name}</h4>
                            <p className="text-sm text-muted-foreground">Captain</p>
                          </div>
                        </div>
                        <Badge variant="outline">Active</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    You haven't joined any teams yet
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={profileData.username}
                    onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                    disabled={!isEditing}
                    data-testid="input-edit-username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    disabled={!isEditing}
                    data-testid="input-edit-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="game-id">Free Fire ID</Label>
                  <Input
                    id="game-id"
                    value={profileData.gameId}
                    onChange={(e) => setProfileData({...profileData, gameId: e.target.value})}
                    disabled={!isEditing}
                    data-testid="input-edit-game-id"
                  />
                </div>
                {isEditing && (
                  <div className="flex space-x-2 pt-4">
                    <Button 
                      onClick={handleSaveProfile}
                      className="bg-gradient-to-r from-primary to-accent"
                      data-testid="button-save-profile"
                    >
                      Save Changes
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsEditing(false)}
                      data-testid="button-cancel-edit"
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
