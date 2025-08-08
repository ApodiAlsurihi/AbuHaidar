import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Car } from "../types";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { 
  Eye, 
  Edit, 
  Trash2, 
  Calendar,
  Gauge,
  Fuel,
  Settings,
  MapPin,
  Heart,
  Share2,
  Star,
  ShoppingCart
} from "lucide-react";
import { cn } from "./ui/utils";
import { useState } from "react";

interface CarCardProps {
  car: Car;
  isAdmin?: boolean;
  onView: (car: Car) => void;
  onEdit?: (car: Car) => void;
  onDelete?: (car: Car) => void;
}

export function CarCard({ car, isAdmin = false, onView, onEdit, onDelete }: CarCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: car.name,
          text: `تحقق من هذه السيارة الرائعة: ${car.name}`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorited(!isFavorited);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatMileage = (mileage: number) => {
    return new Intl.NumberFormat('ar-SA').format(mileage);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group cursor-pointer"
      onClick={() => onView(car)}
    >
      <Card className={cn(
        "overflow-hidden border-0 bg-card/80 backdrop-blur-sm",
        "hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500",
        "ring-1 ring-border hover:ring-primary/30",
        car.sold && "opacity-75"
      )}>
        {/* Image Section */}
        <div className="relative overflow-hidden">
          <div className="aspect-[4/3] bg-muted">
            <ImageWithFallback
              src={car.images[0] || "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=500&h=300&fit=crop"}
              alt={car.name}
              className={cn(
                "w-full h-full object-cover transition-all duration-700",
                "group-hover:scale-105",
                imageLoaded ? "opacity-100" : "opacity-0"
              )}
              onLoad={() => setImageLoaded(true)}
            />
          </div>

          {/* Image overlay with actions */}
          <div className={cn(
            "absolute inset-0 bg-black/20 opacity-0 transition-opacity duration-300",
            isHovered && "opacity-100"
          )}>
            <div className="absolute top-3 right-3 flex gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleFavorite}
                className={cn(
                  "p-2 rounded-full backdrop-blur-md border transition-colors",
                  isFavorited 
                    ? "bg-red-500 text-white border-red-500" 
                    : "bg-white/20 text-white border-white/30 hover:bg-white/30"
                )}
              >
                <Heart className={cn("w-4 h-4", isFavorited && "fill-current")} />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleShare}
                className="p-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white hover:bg-white/30 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="absolute bottom-3 right-3">
              <Badge variant={car.sold ? "destructive" : "default"} className="backdrop-blur-md">
                {car.sold ? "مباع" : "متاح"}
              </Badge>
            </div>
          </div>

          {/* Status badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {car.sold && (
              <Badge variant="destructive" className="shadow-lg">
                <ShoppingCart className="w-3 h-3 ml-1" />
                مباع
              </Badge>
            )}
            
            {!car.sold && (
              <Badge variant="default" className="bg-success text-success-foreground shadow-lg">
                <Star className="w-3 h-3 ml-1" />
                متاح
              </Badge>
            )}
          </div>

          {/* Image counter */}
          {car.images.length > 1 && (
            <div className="absolute bottom-3 left-3">
              <Badge variant="secondary" className="backdrop-blur-md bg-black/50 text-white border-none">
                {car.images.length} صور
              </Badge>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-5 space-y-4">
          {/* Title and Price */}
          <div className="space-y-2">
            <h3 className="font-semibold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {car.name}
            </h3>
            
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-2xl font-bold text-primary">
                  {formatPrice(car.price)}
                </div>
                <div className="text-sm text-muted-foreground">
                  {car.brand} • {car.model}
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-muted-foreground">موديل</div>
                <div className="font-semibold">{car.year}</div>
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Gauge className="w-4 h-4 text-primary" />
              <span>{formatMileage(car.specifications.mileage)} كم</span>
            </div>
            
            <div className="flex items-center gap-2 text-muted-foreground">
              <Fuel className="w-4 h-4 text-primary" />
              <span>{car.specifications.fuelType}</span>
            </div>
            
            <div className="flex items-center gap-2 text-muted-foreground">
              <Settings className="w-4 h-4 text-primary" />
              <span>{car.specifications.transmission}</span>
            </div>
            
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4 text-primary" />
              <span>{car.specifications.condition}</span>
            </div>
          </div>

          {/* Color badge */}
          <div className="flex items-center gap-2">
            <div 
              className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
              style={{ 
                backgroundColor: car.specifications.color === 'أبيض' ? '#ffffff' : 
                                car.specifications.color === 'أسود' ? '#000000' :
                                car.specifications.color === 'أحمر' ? '#ef4444' :
                                car.specifications.color === 'أزرق' ? '#3b82f6' :
                                car.specifications.color === 'أخضر' ? '#10b981' :
                                car.specifications.color === 'فضي' ? '#6b7280' :
                                '#6b7280'
              }}
            />
            <span className="text-sm text-muted-foreground">{car.specifications.color}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="default"
              size="sm"
              className="flex-1 hover:bg-primary-hover transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onView(car);
              }}
            >
              <Eye className="w-4 h-4 ml-2" />
              عرض التفاصيل
            </Button>

            {isAdmin && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit?.(car);
                  }}
                  className="hover:bg-muted-hover transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(car);
                  }}
                  className="hover:bg-destructive hover:text-destructive-foreground transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Hover effect border */}
        <div className={cn(
          "absolute inset-0 rounded-lg border-2 border-transparent transition-colors pointer-events-none",
          isHovered && "border-primary/30"
        )} />
      </Card>
    </motion.div>
  );
}