import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { AuthDialog } from "./AuthDialog";
import { apiService } from "../services/api";
import { toast } from "sonner@2.0.3";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { 
  Shield, 
  Lock, 
  UserPlus, 
  LogIn, 
  Sparkles, 
  CheckCircle,
  Car,
  Users,
  Star
} from "lucide-react";
import { HeroSkeleton } from "./ui/skeleton-enhanced";

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export function AuthGuard({ children, requireAuth = true }: AuthGuardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    setLoading(true);
    try {
      // تهيئة التطبيق أولاً
      await apiService.initialize();
      
      // التحقق من الجلسة
      const session = await apiService.verifySession();
      setIsAuthenticated(!!session);
      
      if (!session && requireAuth) {
        setShowAuthDialog(true);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setIsAuthenticated(false);
      if (requireAuth) {
        setShowAuthDialog(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    setAuthLoading(true);
    try {
      await apiService.login(email, password);
      setIsAuthenticated(true);
      setShowAuthDialog(false);
      
      const user = apiService.getCurrentUser();
      toast.success("مرحباً بك!", {
        description: `تم تسجيل الدخول بنجاح يا ${user?.name}`,
        action: user?.role === 'admin' || user?.role === 'super_admin' ? {
          label: "وضع المدير",
          onClick: () => {}
        } : undefined
      });
    } catch (error: any) {
      toast.error("فشل تسجيل الدخول", {
        description: error.message || "تحقق من البيانات المدخلة"
      });
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (email: string, password: string, name: string, phone?: string) => {
    setAuthLoading(true);
    try {
      await apiService.register(email, password, name, phone);
      setIsAuthenticated(true);
      setShowAuthDialog(false);
      
      toast.success("مرحباً بك في عائلتنا!", {
        description: `تم إنشاء حسابك بنجاح يا ${name}`,
        action: {
          label: "ابدأ التصفح",
          onClick: () => {}
        }
      });
    } catch (error: any) {
      toast.error("فشل إنشاء الحساب", {
        description: error.message || "تحقق من البيانات المدخلة"
      });
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuestAccess = () => {
    setIsAuthenticated(true);
    setShowAuthDialog(false);
    toast.info("تصفح كضيف", {
      description: "يمكنك تصفح السيارات، ولكن بعض الميزات محدودة"
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background" dir="rtl">
        <HeroSkeleton />
      </div>
    );
  }

  if (!isAuthenticated && requireAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-4xl">
          {/* Hero section for authentication */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-8 mb-12"
          >
            <div className="space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.6, delay: 0.2 }}
                className="mx-auto w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-3xl flex items-center justify-center shadow-2xl"
              >
                <Car className="w-10 h-10 text-white" />
              </motion.div>
              
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                  حراج أبو حيدر العولقي
                </h1>
                <p className="text-xl text-accent font-semibold">خلو الناس يسوقو</p>
              </div>
              
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                اكتشف مجموعتنا الواسعة من السيارات المميزة. انضم إلينا اليوم للحصول على أفضل تجربة شراء سيارات.
              </p>
            </div>

            {/* Features highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="border-0 bg-card/50 backdrop-blur-sm">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">أمان وثقة</h3>
                    <p className="text-sm text-muted-foreground">سيارات مفحوصة ومضمونة</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="border-0 bg-card/50 backdrop-blur-sm">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Star className="w-6 h-6 text-success" />
                    </div>
                    <h3 className="font-semibold mb-2">جودة عالية</h3>
                    <p className="text-sm text-muted-foreground">أفضل السيارات بأفضل الأسعار</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="border-0 bg-card/50 backdrop-blur-sm">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Users className="w-6 h-6 text-accent" />
                    </div>
                    <h3 className="font-semibold mb-2">خدمة مميزة</h3>
                    <p className="text-sm text-muted-foreground">فريق محترف ومتخصص</p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              size="lg"
              onClick={() => {
                setAuthMode('register');
                setShowAuthDialog(true);
              }}
              className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 group min-w-[200px]"
            >
              <UserPlus className="w-5 h-5 ml-2 group-hover:scale-110 transition-transform" />
              إنشاء حساب جديد
            </Button>
            
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                setAuthMode('login');
                setShowAuthDialog(true);
              }}
              className="border-2 px-8 py-3 rounded-xl font-semibold hover:bg-muted/50 transition-all duration-300 min-w-[200px]"
            >
              <LogIn className="w-5 h-5 ml-2" />
              تسجيل الدخول
            </Button>
          </motion.div>

          {/* Guest access option */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-center mt-8"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <div className="flex-1 h-px bg-border"></div>
                <span className="text-sm text-muted-foreground">أو</span>
                <div className="flex-1 h-px bg-border"></div>
              </div>
              
              <Button
                variant="ghost"
                onClick={handleGuestAccess}
                className="text-muted-foreground hover:text-foreground"
              >
                <Sparkles className="w-4 h-4 ml-2" />
                تصفح كضيف (ميزات محدودة)
              </Button>
            </div>
          </motion.div>

          {/* Security badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="flex items-center justify-center gap-2 mt-12 text-sm text-muted-foreground"
          >
            <Lock className="w-4 h-4" />
            <span>بياناتك محمية بأعلى معايير الأمان والخصوصية</span>
          </motion.div>
        </div>

        {/* Auth Dialog */}
        <AuthDialog
          open={showAuthDialog}
          onOpenChange={setShowAuthDialog}
          mode={authMode}
          onModeChange={setAuthMode}
          onLogin={handleLogin}
          onRegister={handleRegister}
          loading={authLoading}
        />
      </div>
    );
  }

  return <>{children}</>;
}