import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  Loader2, 
  Shield, 
  UserPlus,
  LogIn,
  Sparkles,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { cn } from "./ui/utils";
import { toast } from "sonner@2.0.3";

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'login' | 'register';
  onModeChange: (mode: 'login' | 'register') => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string, name: string, phone?: string) => Promise<void>;
  loading?: boolean;
}

export function AuthDialog({
  open,
  onOpenChange,
  mode,
  onModeChange,
  onLogin,
  onRegister,
  loading = false
}: AuthDialogProps) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    phone: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const errors: Record<string, string> = {};

    // التحقق من البريد الإلكتروني
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      errors.email = "البريد الإلكتروني مطلوب";
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "البريد الإلكتروني غير صحيح";
    }

    // التحقق من كلمة المرور
    if (!formData.password) {
      errors.password = "كلمة المرور مطلوبة";
    } else if (formData.password.length < 8) {
      errors.password = "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
    } else if (mode === 'register') {
      // متطلبات إضافية للتسجيل
      const hasUpperCase = /[A-Z]/.test(formData.password);
      const hasLowerCase = /[a-z]/.test(formData.password);
      const hasNumbers = /\d/.test(formData.password);
      const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);

      if (!hasUpperCase || !hasLowerCase || !hasNumbers || !hasSpecial) {
        errors.password = "كلمة المرور يجب أن تحتوي على أحرف كبيرة وصغيرة وأرقام ورموز خاصة";
      }
    }

    // التحقق من الاسم في حالة التسجيل
    if (mode === 'register') {
      if (!formData.name.trim()) {
        errors.name = "الاسم مطلوب";
      } else if (formData.name.trim().length < 2) {
        errors.name = "الاسم يجب أن يكون حرفين على الأقل";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      if (mode === 'login') {
        await onLogin(formData.email, formData.password);
      } else {
        await onRegister(formData.email, formData.password, formData.name, formData.phone);
      }
      
      // إعادة تعيين النموذج عند النجاح
      setFormData({ email: "", password: "", name: "", phone: "" });
      setValidationErrors({});
    } catch (error) {
      // الأخطاء يتم التعامل معها في المكون الرئيسي
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // إزالة رسالة الخطأ عند الكتابة
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return { strength: 0, label: "", color: "" };

    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

    const strengthMap = {
      0: { label: "ضعيف جداً", color: "bg-destructive" },
      1: { label: "ضعيف", color: "bg-destructive" },
      2: { label: "متوسط", color: "bg-warning" },
      3: { label: "جيد", color: "bg-primary" },
      4: { label: "قوي", color: "bg-success" },
      5: { label: "قوي جداً", color: "bg-success" }
    };

    return { strength: score, ...strengthMap[score as keyof typeof strengthMap] };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md overflow-hidden p-0">
        <div className="relative">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
          <div className="absolute top-0 right-0 -translate-y-2 translate-x-2">
            <div className="w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
          </div>

          <div className="relative p-6">
            <DialogHeader className="text-center space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center"
              >
                {mode === 'login' ? (
                  <LogIn className="w-8 h-8 text-white" />
                ) : (
                  <UserPlus className="w-8 h-8 text-white" />
                )}
              </motion.div>

              <div>
                <DialogTitle className="text-2xl">
                  {mode === 'login' ? 'مرحباً بعودتك' : 'انضم إلينا اليوم'}
                </DialogTitle>
                <DialogDescription className="mt-2">
                  {mode === 'login' 
                    ? 'سجل دخولك للوصول إلى حسابك' 
                    : 'أنشئ حساباً جديداً واستمتع بخدماتنا'
                  }
                </DialogDescription>
              </div>

              {/* Mode badges */}
              <div className="flex gap-2 justify-center">
                <Badge 
                  variant={mode === 'login' ? 'default' : 'outline'}
                  className="cursor-pointer transition-colors"
                  onClick={() => onModeChange('login')}
                >
                  <LogIn className="w-3 h-3 ml-1" />
                  تسجيل الدخول
                </Badge>
                <Badge 
                  variant={mode === 'register' ? 'default' : 'outline'}
                  className="cursor-pointer transition-colors"
                  onClick={() => onModeChange('register')}
                >
                  <UserPlus className="w-3 h-3 ml-1" />
                  تسجيل جديد
                </Badge>
              </div>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6 mt-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, x: mode === 'login' ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: mode === 'login' ? 20 : -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {/* Name field for registration */}
                  {mode === 'register' && (
                    <div className="space-y-2">
                      <Label htmlFor="name" className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        الاسم الكامل
                      </Label>
                      <div className="relative">
                        <Input
                          id="name"
                          type="text"
                          value={formData.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className={cn(
                            "pl-4 pr-4 h-12 transition-all",
                            validationErrors.name && "border-destructive focus:ring-destructive"
                          )}
                          placeholder="أدخل اسمك الكامل"
                          disabled={loading}
                        />
                        {validationErrors.name && (
                          <div className="absolute left-3 top-1/2 -translate-y-1/2">
                            <AlertCircle className="w-4 h-4 text-destructive" />
                          </div>
                        )}
                      </div>
                      {validationErrors.name && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-sm text-destructive flex items-center gap-1"
                        >
                          <AlertCircle className="w-3 h-3" />
                          {validationErrors.name}
                        </motion.p>
                      )}
                    </div>
                  )}

                  {/* Email field */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      البريد الإلكتروني
                    </Label>
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={cn(
                          "pl-4 pr-4 h-12 transition-all",
                          validationErrors.email && "border-destructive focus:ring-destructive"
                        )}
                        placeholder="example@domain.com"
                        disabled={loading}
                      />
                      {validationErrors.email && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2">
                          <AlertCircle className="w-4 h-4 text-destructive" />
                        </div>
                      )}
                    </div>
                    {validationErrors.email && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-destructive flex items-center gap-1"
                      >
                        <AlertCircle className="w-3 h-3" />
                        {validationErrors.email}
                      </motion.p>
                    )}
                  </div>

                  {/* Password field */}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      كلمة المرور
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        className={cn(
                          "pl-12 pr-4 h-12 transition-all",
                          validationErrors.password && "border-destructive focus:ring-destructive"
                        )}
                        placeholder="أدخل كلمة مرور قوية"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        disabled={loading}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Password strength indicator for registration */}
                    {mode === 'register' && formData.password && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                              className={cn("h-full transition-colors", passwordStrength.color)}
                            />
                          </div>
                          <span className="text-xs font-medium">{passwordStrength.label}</span>
                        </div>
                      </div>
                    )}

                    {validationErrors.password && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-destructive flex items-center gap-1"
                      >
                        <AlertCircle className="w-3 h-3" />
                        {validationErrors.password}
                      </motion.p>
                    )}
                  </div>

                  {/* Phone field for registration */}
                  {mode === 'register' && (
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        رقم الهاتف (اختياري)
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="pl-4 pr-4 h-12"
                        placeholder="+966 5X XXX XXXX"
                        disabled={loading}
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin ml-2" />
                    {mode === 'login' ? 'جاري تسجيل الدخول...' : 'جاري إنشاء الحساب...'}
                  </>
                ) : (
                  <>
                    {mode === 'login' ? (
                      <>
                        <LogIn className="w-4 h-4 ml-2" />
                        تسجيل الدخول
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 ml-2" />
                        إنشاء حساب جديد
                      </>
                    )}
                  </>
                )}
              </Button>

              {/* Terms and security notice for registration */}
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center space-y-3"
                >
                  <Separator />
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Shield className="w-4 h-4" />
                    <span>بياناتك محمية بأعلى معايير الأمان</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    بإنشاء حساب، فإنك توافق على شروط الخدمة وسياسة الخصوصية
                  </p>
                </motion.div>
              )}

              {/* Switch mode */}
              <div className="text-center space-y-2">
                <Separator />
                <p className="text-sm text-muted-foreground">
                  {mode === 'login' ? 'ليس لديك حساب؟' : 'لديك حساب بالفعل؟'}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onModeChange(mode === 'login' ? 'register' : 'login')}
                  disabled={loading}
                  className="text-primary hover:text-primary-hover"
                >
                  <Sparkles className="w-4 h-4 ml-2" />
                  {mode === 'login' ? 'أنشئ حساباً جديداً' : 'سجل دخولك'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}