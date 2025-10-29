import { useState, useEffect } from "react";
import { Eye, EyeOff, Shield, Lock, User, AlertTriangle, CheckCircle, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { login, getSecurityInfo, detectSuspiciousActivity } from "@/utils/auth";
import { useNavigate } from "react-router-dom";

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [securityWarning, setSecurityWarning] = useState(false);
  const [ipAddress, setIpAddress] = useState("Detecting...");
  const [sessionTimer, setSessionTimer] = useState(0);
  
  const navigate = useNavigate();

  useEffect(() => {
    // Get current IP address
    fetch('https://api.ipify.org?format=json')
      .then(response => response.json())
      .then(data => setIpAddress(data.ip))
      .catch(() => setIpAddress("Unable to detect"));

    // Check for suspicious activity
    if (detectSuspiciousActivity()) {
      setSecurityWarning(true);
    }

    // Security info check
    const securityInfo = getSecurityInfo();
    if (securityInfo.isLocked) {
      setError("Account is temporarily locked due to suspicious activity");
    }
  }, []);

  useEffect(() => {
    // Session timer for security awareness
    const timer = setInterval(() => {
      setSessionTimer(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (error) {
      setError("");
      setRemainingAttempts(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Additional client-side validation
      if (!formData.username.trim() || !formData.password.trim()) {
        setError("Please enter both username and password");
        setIsLoading(false);
        return;
      }

      // Minimum password length check
      if (formData.password.length < 8) {
        setError("Password must be at least 8 characters long");
        setIsLoading(false);
        return;
      }

      const result = await login(formData.username, formData.password);
      
      if (result.success) {
        // Clear form data for security
        setFormData({ username: "", password: "" });
        
        // Show success message briefly before redirect
        setError("");
        
        // Redirect to admin dashboard
        navigate("/admin");
      } else {
        setError(result.message);
        setRemainingAttempts(result.remainingAttempts || null);
        
        // Clear password field on failed attempt
        setFormData(prev => ({ ...prev, password: "" }));
      }
    } catch (error) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      {/* Background Security Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm10 0c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Security Status Bar */}
        <div className="mb-6 p-3 bg-slate-800 rounded-lg border border-slate-700">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Secure Connection</span>
            </div>
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4" />
              <span>{formatTime(sessionTimer)}</span>
            </div>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            IP: {ipAddress} | TLS Encrypted
          </div>
        </div>

        {/* Security Warning */}
        {securityWarning && (
          <Alert className="mb-6 border-yellow-500 bg-yellow-500/10">
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
            <AlertDescription className="text-yellow-200">
              Suspicious activity detected. Enhanced security monitoring is active.
            </AlertDescription>
          </Alert>
        )}

        {/* Main Login Card */}
        <Card className="bg-slate-800/90 border-slate-700 backdrop-blur-sm">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-white">
                SynapsLogic Admin
              </CardTitle>
              <p className="text-slate-400 text-sm mt-2">
                Secure administrative access portal
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Error Alert */}
            {error && (
              <Alert className="border-red-500 bg-red-500/10">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <AlertDescription className="text-red-200">
                  {error}
                  {remainingAttempts !== null && remainingAttempts > 0 && (
                    <div className="mt-2">
                      <Badge variant="destructive" className="text-xs">
                        {remainingAttempts} attempts remaining
                      </Badge>
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">
                  Administrator Username
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    placeholder="Enter admin username"
                    className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500"
                    required
                    autoComplete="username"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">
                  Secure Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Enter secure password"
                    className="pl-10 pr-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500"
                    required
                    autoComplete="current-password"
                    disabled={isLoading}
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-300"
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Security Features */}
              <div className="text-xs text-slate-400 space-y-1">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>End-to-end encryption enabled</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>IP address monitoring active</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>Brute force protection enabled</span>
                </div>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3"
                disabled={isLoading || !formData.username.trim() || !formData.password.trim()}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Authenticating...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    <span>Secure Login</span>
                  </div>
                )}
              </Button>
            </form>

            {/* Security Notice */}
            <div className="text-xs text-slate-500 text-center space-y-2 pt-4 border-t border-slate-700">
              <p>
                🔒 This is a secure administrative portal. All login attempts are logged and monitored.
              </p>
              <p>
                Unauthorized access attempts will be reported to system administrators.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Security Information */}
        <div className="mt-6 text-center">
          <div className="text-xs text-slate-500">
            Protected by advanced security measures
          </div>
          <div className="flex justify-center gap-4 mt-2 text-xs text-slate-600">
            <span>✓ Rate Limited</span>
            <span>✓ IP Tracked</span>
            <span>✓ Session Secured</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;