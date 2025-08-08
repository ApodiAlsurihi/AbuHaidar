import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Car } from "../types";
import { Separator } from "./ui/separator";
import { useState } from "react";
import { ChevronLeft, ChevronRight, ShoppingCart, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";

interface CarDetailsProps {
  car: Car | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin?: boolean;
  onSell?: (car: Car) => void;
}

export function CarDetails({ car, open, onOpenChange, isAdmin = false, onSell }: CarDetailsProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!car) return null;

  const images = car.images.length > 0 ? car.images : [
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&h=400&fit=crop"
  ];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleSellClick = () => {
    if (onSell) {
      onSell(car);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div className="flex gap-2">
              {isAdmin && (
                <Button
                  variant={car.sold ? "outline" : "default"}
                  size="sm"
                  onClick={handleSellClick}
                  className={`flex items-center gap-2 ${
                    car.sold 
                      ? 'text-blue-600 border-blue-600 hover:bg-blue-50' 
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {car.sold ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      إلغاء البيع
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      تمييز كمباعة
                    </>
                  )}
                </Button>
              )}
            </div>
            <DialogTitle className="text-right text-2xl">{car.name}</DialogTitle>
          </div>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* معرض الصور المحسن */}
          <div className="relative">
            <div className="aspect-video overflow-hidden rounded-lg border">
              <ImageWithFallback
                src={images[currentImageIndex]}
                alt={`${car.name} - صورة ${currentImageIndex + 1}`}
                className="w-full h-full object-cover"
              />
              
              {car.sold && (
                <Badge className="absolute top-4 right-4 bg-red-500 text-lg px-3 py-1">
                  مباع
                </Badge>
              )}
              
              {images.length > 1 && (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute top-1/2 left-4 transform -translate-y-1/2 opacity-80 hover:opacity-100"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute top-1/2 right-4 transform -translate-y-1/2 opacity-80 hover:opacity-100"
                    onClick={nextImage}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>
            
            {/* صور مصغرة */}
            {images.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-16 rounded-md overflow-hidden border-2 transition-all ${
                      currentImageIndex === index 
                        ? 'border-primary shadow-md' 
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <ImageWithFallback
                      src={image}
                      alt={`صورة مصغرة ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* معلومات أساسية */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-right space-y-4">
              <div>
                <h3 className="text-lg mb-2">معلومات أساسية</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">الماركة:</span> {car.brand}</p>
                  <p><span className="font-medium">الموديل:</span> {car.model}</p>
                  <p><span className="font-medium">سنة الصنع:</span> {car.year}</p>
                  <p><span className="font-medium">السعر:</span> {car.price.toLocaleString('ar-SA')} ر.س</p>
                  <p>
                    <span className="font-medium">الحالة:</span> 
                    <Badge 
                      variant={car.sold ? "destructive" : "default"} 
                      className="mr-2"
                    >
                      {car.sold ? "مباع" : "متاح"}
                    </Badge>
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-lg mb-2">المواصفات</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">المحرك:</span> {car.specifications.engine}</p>
                  <p><span className="font-medium">نوع الوقود:</span> {car.specifications.fuelType}</p>
                  <p><span className="font-medium">ناقل الحركة:</span> {car.specifications.transmission}</p>
                  <p><span className="font-medium">الكيلومترات:</span> {car.specifications.mileage.toLocaleString('ar-SA')} كم</p>
                  <p><span className="font-medium">اللون:</span> {car.specifications.color}</p>
                  <p><span className="font-medium">الحالة:</span> {car.specifications.condition}</p>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <h3 className="text-lg mb-2">وصف السيارة</h3>
              <p className="text-sm leading-relaxed">{car.description}</p>
              
              {isAdmin && (
                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">إجراءات المدير</h4>
                  <p className="text-xs text-muted-foreground mb-3">
                    يمكنك تمييز هذه السيارة كمباعة أو إلغاء بيعها من هنا
                  </p>
                  <Button
                    variant={car.sold ? "outline" : "default"}
                    onClick={handleSellClick}
                    className={`w-full ${
                      car.sold 
                        ? 'text-blue-600 border-blue-600 hover:bg-blue-50' 
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                  >
                    {car.sold ? (
                      <>
                        <RotateCcw className="w-4 h-4 ml-2" />
                        إلغاء البيع وإعادة للمعرض
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 ml-2" />
                        تمييز كمباعة
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}