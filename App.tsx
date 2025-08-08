import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AuthGuard } from "./components/AuthGuard";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { CarCard } from "./components/CarCard";
import { CarDetails } from "./components/CarDetails";
import { AuthDialog } from "./components/AuthDialog";
import { CarForm } from "./components/CarForm";
import { AdminPanel } from "./components/AdminPanel";
import { SearchBar } from "./components/SearchBar";
import { Car } from "./types";
import { toast, Toaster } from "sonner@2.0.3";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./components/ui/alert-dialog";
import { apiService } from "./services/api";
import { CarCardSkeleton, HeroSkeleton } from "./components/ui/skeleton-enhanced";
import { Button } from "./components/ui/button";
import { ArrowUp, Filter, SortAsc, SortDesc, Grid3X3, List, Moon, Sun, UserPlus, LogOut } from "lucide-react";
import { cn } from "./components/ui/utils";

export default function App() {
  const [cars, setCars] = useState<Car[]>([]);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [currentUser, setCurrentUser] = useState(apiService.getCurrentUser());
  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [showCarDetails, setShowCarDetails] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [showCarForm, setShowCarForm] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [carToDelete, setCarToDelete] = useState<Car | null>(null);
  const [carToSell, setCarToSell] = useState<Car | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'price-low' | 'price-high' | 'name'>('newest');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const searchInputRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  // تحميل البيانات عند بدء التطبيق
  useEffect(() => {
    initializeApp();
  }, []);

  // تطبيق البحث
  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch();
    } else {
      applySorting(cars);
    }
  }, [searchQuery, cars, sortBy]);

  // تتبع وضع الـ scroll
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // تطبيق الوضع المظلم
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const initializeApp = async () => {
    setLoading(true);
    try {
      // تحميل السيارات
      await loadCars();
      setCurrentUser(apiService.getCurrentUser());
    } catch (error) {
      console.error('App initialization error:', error);
      toast.error("حدث خطأ في تحميل التطبيق", {
        description: "يرجى إعادة تحميل الصفحة"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadCars = async () => {
    try {
      const carsData = await apiService.getCars();
      setCars(carsData);
      applySorting(carsData);
    } catch (error) {
      console.error('Error loading cars:', error);
      toast.error("فشل في تحميل السيارات", {
        description: "تحقق من الاتصال بالإنترنت"
      });
    }
  };

  const applySorting = (carsToSort: Car[]) => {
    const sorted = [...carsToSort].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'name':
          return a.name.localeCompare(b.name, 'ar');
        default:
          return 0;
      }
    });
    setFilteredCars(sorted);
  };

  const performSearch = async () => {
    if (!searchQuery.trim()) {
      applySorting(cars);
      return;
    }

    setIsSearching(true);
    try {
      const searchResults = await apiService.searchCars(searchQuery);
      applySorting(searchResults);
    } catch (error) {
      console.error('Search error:', error);
      toast.error("فشل في البحث", {
        description: "استخدم البحث المحلي بدلاً من ذلك"
      });
      // استخدام البحث المحلي كبديل
      const localResults = cars.filter(car =>
        car.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.model?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.year?.toString().includes(searchQuery) ||
        car.specifications?.color?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        car.specifications?.fuelType?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      applySorting(localResults);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAuthLogin = async (email: string, password: string) => {
    setAuthLoading(true);
    try {
      await apiService.login(email, password);
      setCurrentUser(apiService.getCurrentUser());
      setShowAuthDialog(false);
      
      const user = apiService.getCurrentUser();
      toast.success("مرحباً بك!", {
        description: `تم تسجيل الدخول بنجاح يا ${user?.name}`,
      });
      
      await loadCars(); // إعادة تحميل السيارات مع الصلاحيات الجديدة
    } catch (error: any) {
      toast.error("فشل تسجيل الدخول", {
        description: error.message || "تحقق من البيانات المدخلة"
      });
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAuthRegister = async (email: string, password: string, name: string, phone?: string) => {
    setAuthLoading(true);
    try {
      await apiService.register(email, password, name, phone);
      setCurrentUser(apiService.getCurrentUser());
      setShowAuthDialog(false);
      
      toast.success("مرحباً بك في عائلتنا!", {
        description: `تم إنشاء حسابك بنجاح يا ${name}`,
      });
      
      await loadCars();
    } catch (error: any) {
      toast.error("فشل إنشاء الحساب", {
        description: error.message || "تحقق من البيانات المدخلة"
      });
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiService.logout();
      setCurrentUser(null);
      toast.success("تم تسجيل الخروج بنجاح!", {
        description: "نراك قريباً"
      });
      await loadCars(); // إعادة تحميل السيارات بدون صلاحيات المدير
    } catch (error) {
      console.error('Logout error:', error);
      toast.error("حدث خطأ أثناء تسجيل الخروج");
    }
  };

  const handleViewCar = (car: Car) => {
    setSelectedCar(car);
    setShowCarDetails(true);
  };

  const handleEditCar = (car: Car) => {
    setEditingCar(car);
    setShowCarForm(true);
  };

  const handleDeleteCar = (car: Car) => {
    setCarToDelete(car);
  };

  const handleSellCar = (car: Car) => {
    setCarToSell(car);
  };

  const confirmDeleteCar = async () => {
    if (!carToDelete) return;

    try {
      await apiService.deleteCar(carToDelete.id);
      await loadCars();
      toast.success("تم حذف السيارة بنجاح!", {
        description: "تم إزالة السيارة نهائياً من المعرض"
      });
      setCarToDelete(null);
    } catch (error) {
      console.error('Delete car error:', error);
      toast.error("فشل في حذف السيارة", {
        description: "يرجى المحاولة مرة أخرى"
      });
    }
  };

  const confirmSellCar = async () => {
    if (!carToSell) return;

    try {
      const updatedCarData = {
        ...carToSell,
        sold: !carToSell.sold
      };

      await apiService.updateCar(carToSell.id, updatedCarData);
      await loadCars();
      
      const action = carToSell.sold ? "إلغاء البيع" : "البيع";
      toast.success(`تم ${action} بنجاح!`, {
        description: carToSell.sold 
          ? "السيارة متاحة الآن للعملاء" 
          : "تم تمييز السيارة كمباعة"
      });
      setCarToSell(null);
      
      if (selectedCar && selectedCar.id === carToSell.id) {
        setSelectedCar({ ...carToSell, sold: !carToSell.sold });
      }
    } catch (error) {
      console.error('Sell car error:', error);
      toast.error("فشل في تحديث حالة السيارة", {
        description: "يرجى المحاولة مرة أخرى"
      });
    }
  };

  const handleSaveCar = async (carData: Omit<Car, 'id' | 'createdAt'>) => {
    try {
      if (editingCar) {
        await apiService.updateCar(editingCar.id, carData);
        toast.success("تم تعديل السيارة بنجاح!", {
          description: "تم حفظ جميع التغييرات"
        });
      } else {
        await apiService.createCar(carData);
        toast.success("تم إضافة السيارة بنجاح!", {
          description: "السيارة متاحة الآن في المعرض"
        });
      }
      
      await loadCars();
      setShowCarForm(false);
      setEditingCar(null);
    } catch (error) {
      console.error('Save car error:', error);
      toast.error("فشل في حفظ السيارة", {
        description: "تحقق من البيانات المدخلة"
      });
    }
  };

  const handleAddCar = () => {
    setEditingCar(null);
    setShowCarForm(true);
  };

  const handleSearchFocus = () => {
    searchInputRef.current?.focus();
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
  const displayedCars = isAdmin ? filteredCars : filteredCars.filter(car => !car.sold);

  const getSortIcon = () => {
    switch (sortBy) {
      case 'newest':
      case 'price-high':
        return <SortDesc className="w-4 h-4" />;
      case 'oldest':
      case 'price-low':
        return <SortAsc className="w-4 h-4" />;
      default:
        return <Filter className="w-4 h-4" />;
    }
  };

  return (
    <AuthGuard requireAuth={false}>
      <div className="min-h-screen bg-background" dir="rtl">
        {/* Enhanced Header */}
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="text-xl font-bold">حراج أبو حيدر العولقي</div>
              {currentUser && (
                <span className="text-sm text-muted-foreground">
                  مرحباً، {currentUser.name}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDarkMode(!isDarkMode)}
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>

              {currentUser ? (
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleAddCar}
                    >
                      إضافة سيارة
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4 ml-2" />
                    تسجيل الخروج
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAuthMode('login');
                      setShowAuthDialog(true);
                    }}
                  >
                    تسجيل الدخول
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      setAuthMode('register');
                      setShowAuthDialog(true);
                    }}
                  >
                    <UserPlus className="w-4 h-4 ml-2" />
                    إنشاء حساب
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>

        {loading ? (
          <>
            <HeroSkeleton />
            <main className="container mx-auto px-4 py-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <CarCardSkeleton key={i} />
                ))}
              </div>
            </main>
          </>
        ) : (
          <>
            {/* Hero Section */}
            <div ref={heroRef}>
              <HeroSection
                onSearchFocus={handleSearchFocus}
                onGetStarted={handleAddCar}
                isAdmin={isAdmin}
                totalCars={cars.length}
                availableCars={cars.filter(c => !c.sold).length}
              />
            </div>

            {isAdmin && (
              <AdminPanel cars={cars} onAddCar={handleAddCar} />
            )}

            <main className="container mx-auto px-4 py-8">
              {/* Enhanced Search and Filters */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 space-y-6"
              >
                <SearchBar
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={setSearchQuery}
                  isLoading={isSearching}
                  placeholder="ابحث عن السيارات... (الاسم، الماركة، الموديل، اللون، إلخ)"
                />

                {/* Filter and View Controls */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-3">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
                    >
                      <option value="newest">الأحدث أولاً</option>
                      <option value="oldest">الأقدم أولاً</option>
                      <option value="price-low">السعر: من الأقل للأعلى</option>
                      <option value="price-high">السعر: من الأعلى للأقل</option>
                      <option value="name">حسب الاسم</option>
                    </select>

                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      {getSortIcon()}
                      ترتيب
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>

              {/* Results Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 text-center"
              >
                <h2 className="text-3xl mb-2">
                  {searchQuery ? `نتائج البحث عن "${searchQuery}"` : "السيارات المتاحة"}
                </h2>
                <p className="text-muted-foreground">
                  {isAdmin 
                    ? `إجمالي ${cars.length} سيارة (${cars.filter(c => !c.sold).length} متاحة، ${cars.filter(c => c.sold).length} مباعة)`
                    : `${displayedCars.length} سيارة متاحة للبيع`
                  }
                  {searchQuery && ` من أصل ${cars.length} سيارة`}
                </p>
              </motion.div>

              {/* Cars Grid/List */}
              <AnimatePresence mode="wait">
                {displayedCars.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="text-center py-16"
                  >
                    <div className="text-6xl mb-6">🚗</div>
                    <h3 className="text-2xl mb-4">
                      {searchQuery 
                        ? `لا توجد نتائج للبحث عن "${searchQuery}"`
                        : "لا توجد سيارات متاحة حالياً"
                      }
                    </h3>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                      {searchQuery 
                        ? "جرب البحث بكلمات مختلفة أو تصفح جميع السيارات"
                        : "يرجى المراجعة لاحقاً أو التواصل معنا للاستفسار"
                      }
                    </p>
                    {searchQuery && (
                      <Button
                        onClick={() => setSearchQuery("")}
                        className="bg-primary hover:bg-primary-hover"
                      >
                        عرض جميع السيارات
                      </Button>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    layout
                    className={cn(
                      viewMode === 'grid' 
                        ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                        : "space-y-4"
                    )}
                  >
                    <AnimatePresence>
                      {displayedCars.map((car) => (
                        <CarCard
                          key={car.id}
                          car={car}
                          isAdmin={isAdmin}
                          onView={handleViewCar}
                          onEdit={handleEditCar}
                          onDelete={handleDeleteCar}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* Enhanced Footer */}
            <footer className="bg-muted/50 mt-16 py-12 border-t border-border">
              <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-right">
                  <div>
                    <h3 className="text-xl mb-4">حراج أبو حيدر العولقي</h3>
                    <p className="text-muted-foreground mb-4">خلو الناس يسوقو</p>
                    <p className="text-sm text-muted-foreground">
                      أفضل معرض سيارات يوفر لك مجموعة واسعة من السيارات المميزة بأفضل الأسعار
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-4">روابط سريعة</h4>
                    <div className="space-y-2 text-sm">
                      <div><button className="text-muted-foreground hover:text-foreground">تصفح السيارات</button></div>
                      <div><button className="text-muted-foreground hover:text-foreground">خدماتنا</button></div>
                      <div><button className="text-muted-foreground hover:text-foreground">اتصل بنا</button></div>
                      <div><button className="text-muted-foreground hover:text-foreground">من نحن</button></div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-4">تواصل معنا</h4>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div>📞 +966 50 000 0000</div>
                      <div>📧 abdullah@alwahdi.net</div>
                      <div>📍 الرياض، المملكة العربية السعودية</div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 pt-8 border-t border-border text-center">
                  <p className="text-sm text-muted-foreground">
                    جميع الحقوق محفوظة © 2024 حراج أبو حيدر العولقي
                  </p>
                </div>
              </div>
            </footer>
          </>
        )}

        {/* Scroll to Top Button */}
        <AnimatePresence>
          {showScrollTop && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={scrollToTop}
              className="fixed bottom-6 left-6 z-50 p-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-shadow"
            >
              <ArrowUp className="w-5 h-5" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Dialogs */}
        <CarDetails 
          car={selectedCar}
          open={showCarDetails}
          onOpenChange={setShowCarDetails}
          isAdmin={isAdmin}
          onSell={handleSellCar}
        />

        <AuthDialog
          open={showAuthDialog}
          onOpenChange={setShowAuthDialog}
          mode={authMode}
          onModeChange={setAuthMode}
          onLogin={handleAuthLogin}
          onRegister={handleAuthRegister}
          loading={authLoading}
        />

        <CarForm
          car={editingCar}
          open={showCarForm}
          onOpenChange={(open) => {
            setShowCarForm(open);
            if (!open) setEditingCar(null);
          }}
          onSave={handleSaveCar}
        />

        {/* Alert Dialogs */}
        <AlertDialog open={!!carToDelete} onOpenChange={() => setCarToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-right">تأكيد الحذف</AlertDialogTitle>
              <AlertDialogDescription className="text-right">
                هل أنت متأكد من حذف السيارة "{carToDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>إلغاء</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDeleteCar} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                حذف
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={!!carToSell} onOpenChange={() => setCarToSell(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-right">
                {carToSell?.sold ? "إلغاء بيع السيارة" : "تأكيد بيع السيارة"}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-right">
                {carToSell?.sold 
                  ? `هل أنت متأكد من إلغاء بيع السيارة "${carToSell?.name}"؟ ستصبح متاحة للبيع مرة أخرى.`
                  : `هل أنت متأكد من بيع السيارة "${carToSell?.name}"؟ ستختفي من قائمة السيارات المتاحة.`
                }
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>إلغاء</AlertDialogCancel>
              <AlertDialogAction 
                onClick={confirmSellCar} 
                className={carToSell?.sold ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-success text-success-foreground hover:bg-success/90"}
              >
                {carToSell?.sold ? "إلغاء البيع" : "تأكيد البيع"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Enhanced Toast notifications */}
        <Toaster 
          position="top-right" 
          dir="rtl"
          toastOptions={{
            style: {
              textAlign: 'right',
              fontFamily: 'inherit'
            },
            className: 'rtl',
          }}
          theme={isDarkMode ? 'dark' : 'light'}
        />
      </div>
    </AuthGuard>
  );
}