import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { User, Bell, Key, Shield, Copy, Check, Save, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { getStoredUser, setStoredUser, updateUserProfile, updateUserPassword } from "../services/api";
import { toast } from "sonner";

export function Settings() {
  const [apiKeyCopied, setApiKeyCopied] = useState(false);
  const mockApiKey = "aq-live-sk-x7f2t9p1q4r8m3n6";

  const storedUser = getStoredUser();

  // Profile form state
  const [fullName, setFullName] = useState(storedUser?.full_name || "");
  const [email, setEmail] = useState(storedUser?.email || "");
  const [phone, setPhone] = useState(storedUser?.phone || "");
  const [saving, setSaving] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const u = getStoredUser();
    if (u) {
      setFullName(u.full_name || "");
      setEmail(u.email || "");
      setPhone(u.phone || "");
    }
  }, []);

  const copyApiKey = () => {
    navigator.clipboard.writeText(mockApiKey);
    setApiKeyCopied(true);
    setTimeout(() => setApiKeyCopied(false), 2000);
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim() || !email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    const current = getStoredUser();
    if (!current) return;

    setSaving(true);
    try {
      await updateUserProfile(current.user_id, fullName.trim(), email.trim(), phone.trim());
      toast.success("Profile updated successfully!");
    } catch (e: any) {
      toast.error(e.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!newPassword || newPassword !== confirmPassword) {
      toast.error("New passwords do not match or are empty.");
      return;
    }
    const current = getStoredUser();
    if (!current) return;

    setSavingPassword(true);
    try {
      await updateUserPassword(current.user_id, newPassword);
      toast.success("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e: any) {
      toast.error(e.message || "Failed to update password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = fullName
    ? fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
    : "U";

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl text-foreground mb-2 font-semibold">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          {/*<TabsTrigger value="api">API Keys</TabsTrigger>*/}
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
              {/* Avatar + Name display */}
              <div className="flex items-center gap-5 mb-8 pb-8 border-b border-border">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                  {initials}
                </div>
                <div>
                  <h2 className="text-2xl text-foreground mb-0.5 font-semibold">{fullName || "Your Name"}</h2>
                  <p className="text-muted-foreground">{email || "your@email.com"}</p>
                  {phone && <p className="text-sm text-muted-foreground mt-0.5">{phone}</p>}
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                    className="border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="border-border"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                  <Button variant="outline" onClick={() => {
                    const u = getStoredUser();
                    setFullName(u?.full_name || "");
                    setEmail(u?.email || "");
                    setPhone(u?.phone || "");
                  }}>
                    Reset
                  </Button>
                  <Button
                    disabled={saving}
                    onClick={handleSaveProfile}
                    className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all"
                  >
                    {saving ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Save className="w-4 h-4" /> Save Changes
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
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
              <div className="space-y-4">
                {[
                  { label: "Analysis Complete", desc: "Get notified when analysis finishes", defaultOn: true },
                  { label: "Quality Alerts", desc: "Receive alerts for unsafe water detection", defaultOn: true },
                  { label: "Weekly Summary", desc: "Get weekly analysis reports via email", defaultOn: false },
                  { label: "Product Updates", desc: "News about features and improvements", defaultOn: true },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors">
                    <div>
                      <div className="text-foreground mb-1">{item.label}</div>
                      <div className="text-sm text-muted-foreground">{item.desc}</div>
                    </div>
                    <Switch defaultChecked={item.defaultOn} />
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* API Keys Tab */}
        <TabsContent value="api">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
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
                    <span className="px-3 py-1 rounded-full bg-[#10B981]/10 text-[#10B981] text-sm border border-[#10B981]/20">Active</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 px-4 py-3 rounded-lg bg-background border border-border font-mono text-sm truncate">
                      {mockApiKey}
                    </div>
                    <Button variant="outline" size="sm" onClick={copyApiKey} className="flex-shrink-0">
                      {apiKeyCopied ? (
                        <><Check className="w-4 h-4 mr-2 text-[#10B981]" />Copied</>
                      ) : (
                        <><Copy className="w-4 h-4 mr-2" />Copy</>
                      )}
                    </Button>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-amber-900">
                      <strong>Keep your API keys secure.</strong> Never share them publicly or commit them to version control.
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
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
                      <Input id="currentPassword" type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="border-border" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input id="newPassword" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="border-border" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="border-border" />
                    </div>
                    <Button
                      disabled={savingPassword}
                      className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all"
                      onClick={handleUpdatePassword}
                    >
                      {savingPassword ? "Updating..." : "Update Password"}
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
                <div className="pt-2">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                    <div>
                      <div className="text-destructive mb-1 font-medium">Delete Account</div>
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
