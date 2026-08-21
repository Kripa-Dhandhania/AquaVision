import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { User, Bell, Key, Shield, Copy, Check, Save, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { getStoredUser, setStoredUser, updateUserProfile, updateUserPassword, updateUserNotifications } from "../services/api";
import { toast } from "sonner";

export function Settings() {
  const storedUser = getStoredUser();
  const [isPro, setIsPro] = useState(storedUser?.is_pro || false); 
  const [apiKeyCopied, setApiKeyCopied] = useState(false);
  const mockApiKey = "aq-live-sk-x7f2t9p1q4r8m3n6";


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

  // Notifications state
  const [notificationsEnabled, setNotificationsEnabled] = useState(storedUser?.notifications_enabled ?? true);
  const [updatingNotifications, setUpdatingNotifications] = useState(false);

  useEffect(() => {
    const u = getStoredUser();
    if (u) {
      setFullName(u.full_name || "");
      setEmail(u.email || "");
      setPhone(u.phone || "");
      setNotificationsEnabled(u.notifications_enabled ?? true);
      setIsPro(u.is_pro || false);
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

  const handleToggleNotifications = async (checked: boolean) => {
    const current = getStoredUser();
    if (!current) return;
    
    setNotificationsEnabled(checked);
    setUpdatingNotifications(true);
    try {
      await updateUserNotifications(current.user_id, checked);
      setStoredUser({ ...current, notifications_enabled: checked });
      toast.success(checked ? "Email notifications enabled" : "Email notifications disabled");
    } catch (e: any) {
      toast.error(e.message || "Failed to update notification settings.");
      setNotificationsEnabled(!checked);
    } finally {
      setUpdatingNotifications(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const initiateRazorpayCheckout = async () => {
    const user = getStoredUser();
    if (!user) {
      toast.error("Please login to upgrade.");
      return;
    }

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      toast.error("Failed to load payment gateway. Please check your connection.");
      return;
    }

    try {
      // Create order on backend
      const res = await fetch("http://localhost:5000/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.user_id }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to create order");
      }

      const options = {
        key: data.key_id,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "AquaVision Pro",
        description: "Upgrade to AquaVision Pro Plan",
        order_id: data.order.id,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch("http://localhost:5000/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                user_id: user.user_id,
              }),
            });
            const verifyData = await verifyRes.json();
            
            if (verifyRes.ok) {
              setIsPro(true);
              setStoredUser({ ...user, is_pro: true });
              toast.success("Successfully upgraded to Pro!");
            } else {
              toast.error(verifyData.error || "Payment verification failed.");
            }
          } catch (err) {
            toast.error("Failed to verify payment on server.");
          }
        },
        prefill: {
          name: user.full_name || "",
          email: user.email || "",
          contact: user.phone || ""
        },
        theme: {
          color: "#0ea5e9" // sky-500
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        toast.error(`Payment failed: ${response.error.description}`);
      });
      rzp.open();
    } catch (e: any) {
      toast.error(e.message || "Something went wrong while initiating checkout.");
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
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200/60 dark:border-slate-800/80 pb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 font-semibold px-2.5 py-0.5 text-xs">
            Preferences
          </span>
          <span className="text-xs text-muted-foreground">• Account configurations</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-heading">
          System <span className="gradient-text-ocean">Settings</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Manage user credentials, alert notifications, and security protocols</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-slate-200/60 dark:bg-slate-900/60 backdrop-blur-md p-1 rounded-xl border border-slate-300/40 dark:border-slate-800">
          <TabsTrigger value="profile" className="rounded-lg text-xs font-semibold data-[state=active]:bg-sky-500 data-[state=active]:text-white transition-all">
            <User className="w-3.5 h-3.5 mr-1.5" /> User Profile
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg text-xs font-semibold data-[state=active]:bg-sky-500 data-[state=active]:text-white transition-all">
            <Bell className="w-3.5 h-3.5 mr-1.5" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="subscription" className="rounded-lg text-xs font-semibold data-[state=active]:bg-sky-500 data-[state=active]:text-white transition-all">
            <Shield className="w-3.5 h-3.5 mr-1.5" /> Subscription
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg text-xs font-semibold data-[state=active]:bg-sky-500 data-[state=active]:text-white transition-all hidden">
            <Shield className="w-3.5 h-3.5 mr-1.5" /> Security
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Card className="glass-card p-8 rounded-3xl">
              {/* Avatar + Name display */}
              <div className="flex items-center gap-5 mb-8 pb-8 border-b border-slate-200/60 dark:border-slate-800/80">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-sky-500 to-emerald-400 flex items-center justify-center text-white text-2xl font-extrabold font-heading flex-shrink-0 shadow-lg shadow-sky-500/20">
                  {initials}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground font-heading mb-0.5">{fullName || "User Analyst"}</h2>
                  <p className="text-xs text-muted-foreground">{email || "analyst@aquavision.io"}</p>
                  {phone && <p className="text-xs font-mono text-sky-500 mt-1">{phone}</p>}
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-xs font-semibold text-foreground">Full Name</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                    className="rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border-slate-300/60 dark:border-slate-800 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-semibold text-foreground">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border-slate-300/60 dark:border-slate-800 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs font-semibold text-foreground">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border-slate-300/60 dark:border-slate-800 text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/60 dark:border-slate-800/80">
                  <Button variant="outline" size="sm" className="rounded-xl text-xs" onClick={() => {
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
                    className="shimmer-btn text-white font-semibold rounded-xl text-xs py-2 px-5 shadow-lg shadow-sky-500/20"
                  >
                    {saving ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Save className="w-3.5 h-3.5" /> Save Changes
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
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <Card className="glass-card p-8 rounded-3xl">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground font-heading">Notifications & Alerts</h2>
                  <p className="text-xs text-muted-foreground">Configure automated email and push alerts</p>
                </div>
              </div>
              <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/40">
                    <div>
                      <div className="text-xs font-bold text-foreground flex items-center gap-2">
                        Analysis Complete 
                        {updatingNotifications && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">Get an email when water sample analysis finishes</div>
                    </div>
                    <Switch checked={notificationsEnabled} onCheckedChange={handleToggleNotifications} disabled={updatingNotifications} />
                  </div>
                {[
                  { label: "Water Quality Alerts", desc: "Receive instant alerts when WHO safety threshold is violated", defaultOn: true },
                  { label: "Weekly Summary Digest", desc: "Weekly water purity trend metrics via email", defaultOn: false },
                  { label: "System Updates", desc: "Product updates and machine learning model improvements", defaultOn: true },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/40">
                    <div>
                      <div className="text-xs font-bold text-foreground">{item.label}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</div>
                    </div>
                    <Switch defaultChecked={item.defaultOn} />
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <Card className="glass-card p-8 rounded-3xl">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground font-heading">Account Security</h2>
                  <p className="text-xs text-muted-foreground">Manage password policies and account authentication</p>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-foreground font-heading mb-4">Change Password</h3>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="currentPassword" className="text-xs font-semibold">Current Password</Label>
                      <Input id="currentPassword" type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border-slate-300/60 dark:border-slate-800 text-xs" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="newPassword" className="text-xs font-semibold">New Password</Label>
                      <Input id="newPassword" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border-slate-300/60 dark:border-slate-800 text-xs" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="confirmPassword" className="text-xs font-semibold">Confirm New Password</Label>
                      <Input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border-slate-300/60 dark:border-slate-800 text-xs" />
                    </div>
                    <Button
                      disabled={savingPassword}
                      className="shimmer-btn text-white font-semibold rounded-xl text-xs py-2 px-5 shadow-lg shadow-sky-500/20"
                      onClick={handleUpdatePassword}
                    >
                      {savingPassword ? "Updating..." : "Update Password"}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>
        
        {/* Subscription Tab */}
        <TabsContent value="subscription">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Card className="glass-card p-8 rounded-3xl border-slate-200/60 dark:border-slate-800/80">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 space-y-4">
                  <h3 className="text-xl font-bold text-foreground font-heading">
                    AquaVision <span className="text-sky-500">Pro</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Upgrade to Pro to unlock unlimited ML scans, full chemical & TDS estimates, geospatial location mapping, and priority support.
                  </p>
                  
                  {isPro ? (
                    <div className="flex items-center gap-2 text-emerald-500 bg-emerald-500/10 px-4 py-2 rounded-lg w-fit">
                      <Check className="w-5 h-5" />
                      <span className="font-semibold text-sm">You are currently on the Pro Plan!</span>
                    </div>
                  ) : (
                    <Button 
                      onClick={initiateRazorpayCheckout}
                      className="shimmer-btn text-white font-semibold rounded-xl px-8 py-2.5 shadow-lg shadow-sky-500/30">
                      Upgrade to Pro for ₹29/month
                    </Button>
                  )}
                </div>
                
                <div className="w-full md:w-64 p-6 bg-slate-100/60 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center text-center">
                   <div className="w-12 h-12 bg-sky-500/20 text-sky-500 rounded-full flex items-center justify-center mb-4">
                     <Shield className="w-6 h-6" />
                   </div>
                   <h4 className="font-bold text-foreground mb-1">Current Plan</h4>
                   <p className="text-xl font-extrabold text-sky-500">{isPro ? "Pro" : "Free"}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

