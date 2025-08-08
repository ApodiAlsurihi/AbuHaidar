import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Car } from "../types";
import { PlusCircle, Car as CarIcon, ShoppingCart, TrendingUp, Database, Users } from "lucide-react";
import { apiService } from "../services/api";

interface AdminPanelProps {
  cars: Car[];
  onAddCar: () => void;
}

interface Stats {
  total: number;
  available: number;
  sold: number;
  brands: number;
  totalValue: number;
  recentlyAdded: number;
}

export function AdminPanel({ cars, onAddCar }: AdminPanelProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStats();
  }, [cars]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const statsData = await apiService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
      // حساب الإحصائيات محلياً كبديل
      const localStats = {
        total: cars.length,
        available: cars.filter(car => !car.sold).length,
        sold: cars.filter(car => car.sold).length,
        brands: [...new Set(cars.map(car => car.brand))].length,
        totalValue: cars.reduce((sum, car) => sum + car.price, 0),
        recentlyAdded: cars.filter(car => {
          const createdAt = new Date(car.createdAt);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return createdAt > weekAgo;
        }).length
      };
      setStats(localStats);
    } finally {
      setLoading(false);
    }
  };

  if (!stats) {
    return (
      <div className="bg-muted/50 py-4">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p>جاري تحميل الإحصائيات...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-muted/50 py-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl mb-1">لوحة تحكم المدير</h2>
            <p className="text-muted-foreground">إدارة شاملة لمعرض السيارات</p>
          </div>
          
          <Button onClick={onAddCar} className="flex items-center gap-2">
            <PlusCircle className="w-4 h-4" />
            إضافة سيارة جديدة
          </Button>
        </div>

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي السيارات</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">متاحة للبيع</CardTitle>
              <CarIcon className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.available}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">مباعة</CardTitle>
              <ShoppingCart className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.sold}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">عدد الماركات</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.brands}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">القيمة الإجمالية</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold">
                {(stats.totalValue / 1000000).toFixed(1)}م ر.س
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">مضافة حديثاً</CardTitle>
              <PlusCircle className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.recentlyAdded}</div>
              <p className="text-xs text-muted-foreground">آخر 7 أيام</p>
            </CardContent>
          </Card>
        </div>

        {/* معلومات إضافية */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">نسبة المبيعات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span>معدل البيع</span>
                <Badge variant={stats.total > 0 && (stats.sold / stats.total) > 0.3 ? "default" : "secondary"}>
                  {stats.total > 0 ? Math.round((stats.sold / stats.total) * 100) : 0}%
                </Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300" 
                  style={{ 
                    width: `${stats.total > 0 ? (stats.sold / stats.total) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">متوسط أسعار السيارات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>متوسط السعر:</span>
                  <span className="font-bold">
                    {stats.total > 0 
                      ? Math.round(stats.totalValue / stats.total).toLocaleString('ar-SA') 
                      : 0} ر.س
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>إجمالي القيمة:</span>
                  <span className="font-bold">
                    {stats.totalValue.toLocaleString('ar-SA')} ر.س
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">النشاط الأخير</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>سيارات جديدة:</span>
                  <Badge variant="outline">
                    {stats.recentlyAdded} هذا الأسبوع
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>إجمالي الماركات:</span>
                  <span className="font-bold">{stats.brands} ماركة</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}