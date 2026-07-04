import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { User, Bell, Key, Shield, Copy, Check } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export function Settings() {
  const [apiKeyCopied, setApiKeyCopied] = useState(false);
  const mockApiKey = "demo-api-key-12345";

  const copyApiKey = () => {
    navigator.clipboard.writeText(mockApiKey);
    setApiKeyCopied(true);
    setTimeout(() => setApiKeyCopied(false), 2000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl text-foreground mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="api">API Keys</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="p-8 border-border">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl text-foreground mb-1">Your Profile</h2>
                  <p className="text-muted-foreground">Update your personal information</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" defaultValue="John" className="border-border" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" defaultValue="Doe" className="border-border" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue="john.doe@example.com" className="border-border" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="organization">Organization</Label>
                  <Input id="organization" defaultValue="Environmental Research Lab" className="border-border" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Input id="role" defaultValue="Water Quality Researcher" className="border-border" />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                  <Button variant="outline">Cancel</Button>
                  <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all">
                    Save Changes
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="p-8 border-border">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center">
                  <Bell className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl text-foreground mb-1">Notifications</h2>
                  <p className="text-muted-foreground">Configure how you receive alerts</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors">
                  <div>
                    <div className="text-foreground mb-1">Analysis Complete</div>
                    <div className="text-sm text-muted-foreground">Get notified when analysis finishes</div>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors">
                  <div>
                    <div className="text-foreground mb-1">Quality Alerts</div>
                    <div className="text-sm text-muted-foreground">Receive alerts for unsafe water detection</div>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors">
                  <div>
                    <div className="text-foreground mb-1">Weekly Summary</div>
                    <div className="text-sm text-muted-foreground">Get weekly analysis reports via email</div>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors">
                  <div>
                    <div className="text-foreground mb-1">Product Updates</div>
                    <div className="text-sm text-muted-foreground">News about features and improvements</div>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* API Keys Tab */}
        <TabsContent value="api">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="p-8 border-border">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center">
                  <Key className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl text-foreground mb-1">API Keys</h2>
                  <p className="text-muted-foreground">Manage your API access for research integration</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 rounded-xl bg-gradient-to-br from-[#0EA5E9]/10 to-[#0284C7]/10 border border-[#0EA5E9]/20">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg text-foreground mb-1">Production API Key</h3>
                      <p className="text-sm text-muted-foreground">Use this key for production applications</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#10B981]/10 text-[#10B981] text-sm border border-[#10B981]/20">
                      Active
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 px-4 py-3 rounded-lg bg-background border border-border font-mono text-sm">
                      {mockApiKey}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyApiKey}
                      className="flex-shrink-0"
                    >
                      {apiKeyCopied ? (
                        <>
                          <Check className="w-4 h-4 mr-2 text-[#10B981]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="mt-4 text-sm text-muted-foreground">
                    Created on June 1, 2026 • Last used 2 hours ago
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div>
                    <div className="text-foreground mb-1">Need more API keys?</div>
                    <div className="text-sm text-muted-foreground">Create additional keys for different environments</div>
                  </div>
                  <Button variant="outline">
                    Generate New Key
                  </Button>
                </div>

                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-amber-900">
                      <strong>Keep your API keys secure.</strong> Never share them publicly or commit them to version control. 
                      Treat them like passwords.
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="p-8 border-border">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl text-foreground mb-1">Security</h2>
                  <p className="text-muted-foreground">Manage your account security settings</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg text-foreground mb-4">Change Password</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input id="currentPassword" type="password" className="border-border" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input id="newPassword" type="password" className="border-border" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input id="confirmPassword" type="password" className="border-border" />
                    </div>
                    <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all">
                      Update Password
                    </Button>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors">
                    <div>
                      <div className="text-foreground mb-1">Two-Factor Authentication</div>
                      <div className="text-sm text-muted-foreground">Add an extra layer of security to your account</div>
                    </div>
                    <Button variant="outline">Enable</Button>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                    <div>
                      <div className="text-destructive mb-1">Delete Account</div>
                      <div className="text-sm text-muted-foreground">Permanently delete your account and all data</div>
                    </div>
                    <Button variant="destructive">Delete</Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
