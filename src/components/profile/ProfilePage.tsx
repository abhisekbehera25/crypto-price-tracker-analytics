
import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { User, Settings, Bell, Shield, Copy, Eye, EyeOff, CheckSquare, Clock, Wallet, LogOut, Mail, Smartphone } from "lucide-react";

export const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [showWalletId, setShowWalletId] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    username: user?.username || "",
    email: user?.email || "",
    bio: "Crypto enthusiast since 2017. Focused on long-term investments in Bitcoin, Ethereum, and select altcoins.",
    phone: "+1 (555) 123-4567",
    notifications: {
      email: true,
      push: true,
      marketAlerts: true,
      promotions: false
    }
  });
  
  // Handle form field changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle notifications toggle
  const handleNotificationToggle = (key: string) => {
    setFormData(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key as keyof typeof prev.notifications]
      }
    }));
  };
  
  // Handle save profile
  const handleSaveProfile = () => {
    // Simulate saving profile
    setTimeout(() => {
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    }, 1000);
  };
  
  // Handle copy wallet ID
  const handleCopyWalletId = () => {
    if (user?.walletId) {
      navigator.clipboard.writeText(user.walletId);
      toast.success("Wallet ID copied to clipboard!");
    }
  };
  
  // Handle logout
  const handleLogout = () => {
    toast.success("Logged out successfully");
    logout();
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">Manage your account settings and preferences</p>
      </div>
      
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="profile" className="flex items-center gap-1">
            <User className="h-4 w-4" />
            <span>Profile</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-1">
            <Bell className="h-4 w-4" />
            <span>Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-1">
            <Shield className="h-4 w-4" />
            <span>Security</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>Update your personal details and profile picture</CardDescription>
                </div>
                {!isEditing ? (
                  <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                    <Button onClick={handleSaveProfile}>Save Changes</Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="flex flex-col items-center gap-2">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}`} />
                    <AvatarFallback>{user?.username?.slice(0, 2).toUpperCase() || 'U'}</AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <Button variant="outline" size="sm">
                      Change Avatar
                    </Button>
                  )}
                </div>
                
                <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      disabled={!isEditing}
                      rows={3}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-lg font-medium mb-3">Wallet Information</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="walletId">Wallet ID</Label>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setShowWalletId(!showWalletId)}
                      >
                        {showWalletId ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <div className="flex">
                      <Input
                        id="walletId"
                        value={showWalletId ? (user?.walletId || "0x7a2e8c919...78a5d") : "•••••••••••••••••••••••••••••••"}
                        disabled
                        className="font-mono"
                      />
                      <Button 
                        variant="secondary" 
                        className="ml-2" 
                        onClick={handleCopyWalletId}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Your wallet ID is used for receiving crypto transactions
                    </p>
                  </div>
                  
                  <div className="flex flex-col space-y-2">
                    <Label>Account Status</Label>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-500 hover:bg-green-600">Verified</Badge>
                      <Badge variant="outline">Level 2</Badge>
                      <span className="text-sm text-muted-foreground">Since {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Activity</CardTitle>
                <CardDescription>Recent sessions and security events</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { type: "Login", date: "Today, 10:23 AM", location: "Mumbai, India", device: "Chrome on Windows" },
                  { type: "Login", date: "Yesterday, 6:45 PM", location: "Mumbai, India", device: "Mobile App on Android" },
                  { type: "Password Change", date: "May 12, 2025", location: "Mumbai, India", device: "Chrome on Windows" }
                ].map((activity, index) => (
                  <div key={index} className="flex gap-3 pb-3 border-b last:border-0 last:pb-0">
                    <div className="p-2 rounded-full bg-primary/10 text-primary h-fit">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">{activity.type}</p>
                      <div className="text-sm text-muted-foreground">
                        <span>{activity.date}</span>
                        <span className="mx-1">•</span>
                        <span>{activity.location}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{activity.device}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button variant="link" size="sm">View All Activity</Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Account Management</CardTitle>
                <CardDescription>Manage your account settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <div className="flex gap-2 items-center">
                      <Wallet className="h-4 w-4 text-muted-foreground" />
                      <span>Download Account Statement</span>
                    </div>
                    <Button variant="outline" size="sm">Download</Button>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <div className="flex gap-2 items-center">
                      <CheckSquare className="h-4 w-4 text-muted-foreground" />
                      <span>Advanced Verification</span>
                    </div>
                    <Button variant="outline" size="sm">Verify</Button>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <div className="flex gap-2 items-center">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span>Account Preferences</span>
                    </div>
                    <Button variant="outline" size="sm">Settings</Button>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <div className="flex gap-2 items-center">
                      <LogOut className="h-4 w-4 text-red-500" />
                      <span className="text-red-500">Logout from all devices</span>
                    </div>
                    <Button variant="destructive" size="sm" onClick={handleLogout}>Logout</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>Manage how you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Notification Channels</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <Label htmlFor="email-notifications" className="cursor-pointer">Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                      </div>
                    </div>
                    <Switch 
                      id="email-notifications" 
                      checked={formData.notifications.email}
                      onCheckedChange={() => handleNotificationToggle("email")}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <Label htmlFor="push-notifications" className="cursor-pointer">Push Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive notifications on your device</p>
                      </div>
                    </div>
                    <Switch 
                      id="push-notifications" 
                      checked={formData.notifications.push}
                      onCheckedChange={() => handleNotificationToggle("push")}
                    />
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Notification Types</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="market-alerts" className="cursor-pointer">Market Alerts</Label>
                      <p className="text-sm text-muted-foreground">Price changes, market movements, and investment opportunities</p>
                    </div>
                    <Switch 
                      id="market-alerts" 
                      checked={formData.notifications.marketAlerts}
                      onCheckedChange={() => handleNotificationToggle("marketAlerts")}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="promotions" className="cursor-pointer">Promotions & News</Label>
                      <p className="text-sm text-muted-foreground">Special offers, new features, and crypto news updates</p>
                    </div>
                    <Switch 
                      id="promotions" 
                      checked={formData.notifications.promotions}
                      onCheckedChange={() => handleNotificationToggle("promotions")}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={() => toast.success("Notification preferences saved!")}>
                Save Preferences
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Manage your account security and authentication options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Password</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <Input id="current-password" type="password" placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input id="new-password" type="password" placeholder="••••••••" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">Confirm New Password</Label>
                      <Input id="confirm-password" type="password" placeholder="••••••••" />
                    </div>
                  </div>
                  <Button 
                    onClick={() => toast.success("Password updated successfully!")}
                  >
                    Update Password
                  </Button>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Two-Factor Authentication</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">2FA Status</p>
                      <p className="text-sm text-muted-foreground">Two-factor authentication adds an extra layer of security</p>
                    </div>
                    <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-500/20">
                      Not Enabled
                    </Badge>
                  </div>
                  <Button>Enable 2FA</Button>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Session Management</h3>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">You're currently logged in on 2 devices</p>
                  <div className="flex justify-between">
                    <Button variant="outline">View All Devices</Button>
                    <Button variant="destructive">Logout All Devices</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
