import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Car } from "../types";
import { ImageUploader } from "./ImageUploader";
import { apiService } from "../services/api";
import { toast } from "sonner@2.0.3";
import { Loader2 } from "lucide-react";

interface CarFormProps {
  car?: Car | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (car: Omit<Car, 'id' | 'createdAt'>) => void;
}

export function CarForm({ car, open, onOpenChange, onSave }: CarFormProps) {
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    model: "",
    year: new Date().getFullYear(),
    price: 0,
    images: [] as string[],
    specifications: {
      engine: "",
      fuelType: "",
      transmission: "",
      mileage: 0,
      color: "",
      condition: ""
    },
    description: "",
    sold: false
  });

  useEffect(() => {
    if (car) {
      setFormData({
        name: car.name,
        brand: car.brand,
        model: car.model,
        year: car.year,
        price: car.price,
        images: car.images || [],
        specifications: {
          engine: car.specifications.engine,
          fuelType: car.specifications.fuelType,
          transmission: car.specifications.transmission,
          mileage: car.specifications.mileage,
          color: car.specifications.color,
          condition: car.specifications.condition
        },
        description: car.description,
        sold: car.sold || false
      });
    } else {
      setFormData({
        name: "",
        brand: "",
        model: "",
        year: new Date().getFullYear(),
        price: 0,
        images: [],
        specifications: {
          engine: "",
          fuelType: "",
          transmission: "",
          mileage: 0,
          color: "",
          condition: ""
        },
        description: "",
        sold: false
      });
    }
  }, [car]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSpecificationChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [field]: value
      }
    }));
  };

  const handleImagesChange = async (files: File[]) => {
    if (files.length === 0) return;

    setUploadingImages(true);
    try {
      const uploadPromises = files.map(file => apiService.uploadImage(file));
      const uploadResults = await Promise.all(uploadPromises);
      
      const newImageUrls = uploadResults.map(result => result.url).filter(Boolean);
      
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...newImageUrls]
      }));
      
      toast.success(`تم رفع ${newImageUrls.length} صورة بنجاح`);
    } catch (error) {
      console.error('Error uploading images:', error);
      toast.error("فشل في رفع الصور");
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.brand.trim() || !formData.model.trim()) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    if (formData.price <= 0) {
      toast.error("يرجى إدخال سعر صحيح");
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);
    } catch (error) {
      console.error('Error saving car:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="text-right">
            {car ? "تعديل السيارة" : "إضافة سيارة جديدة"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
          {/* المعلومات الأساسية */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">اسم السيارة *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="مثل: تويوتا كامري 2022"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brand">الماركة *</Label>
              <Select value={formData.brand} onValueChange={(value) => handleInputChange('brand', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الماركة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="تويوتا">تويوتا</SelectItem>
                  <SelectItem value="نيسان">نيسان</SelectItem>
                  <SelectItem value="هوندا">هوندا</SelectItem>
                  <SelectItem value="مازدا">مازدا</SelectItem>
                  <SelectItem value="متسوبيشي">متسوبيشي</SelectItem>
                  <SelectItem value="هيونداي">هيونداي</SelectItem>
                  <SelectItem value="كيا">كيا</SelectItem>
                  <SelectItem value="شيفروليه">شيفروليه</SelectItem>
                  <SelectItem value="فورد">فورد</SelectItem>
                  <SelectItem value="بي ام دبليو">بي ام دبليو</SelectItem>
                  <SelectItem value="مرسيدس">مرسيدس</SelectItem>
                  <SelectItem value="أودي">أودي</SelectItem>
                  <SelectItem value="لكزس">لكزس</SelectItem>
                  <SelectItem value="إنفينيتي">إنفينيتي</SelectItem>
                  <SelectItem value="أخرى">أخرى</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">الموديل *</Label>
              <Input
                id="model"
                value={formData.model}
                onChange={(e) => handleInputChange('model', e.target.value)}
                placeholder="مثل: كامري، التيما، أكورد"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">سنة الصنع *</Label>
              <Input
                id="year"
                type="number"
                min="1990"
                max={new Date().getFullYear() + 1}
                value={formData.year}
                onChange={(e) => handleInputChange('year', parseInt(e.target.value) || new Date().getFullYear())}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">السعر (ريال سعودي) *</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="1000"
                value={formData.price}
                onChange={(e) => handleInputChange('price', parseInt(e.target.value) || 0)}
                placeholder="مثل: 50000"
                required
              />
            </div>
          </div>

          {/* المواصفات */}
          <div className="space-y-4">
            <h3 className="text-lg">المواصفات التقنية</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="engine">المحرك</Label>
                <Input
                  id="engine"
                  value={formData.specifications.engine}
                  onChange={(e) => handleSpecificationChange('engine', e.target.value)}
                  placeholder="مثل: 2.5L V6"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fuelType">نوع الوقود</Label>
                <Select value={formData.specifications.fuelType} onValueChange={(value) => handleSpecificationChange('fuelType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع الوقود" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="بنزين">بنزين</SelectItem>
                    <SelectItem value="ديزل">ديزل</SelectItem>
                    <SelectItem value="هايبرد">هايبرد</SelectItem>
                    <SelectItem value="كهربائي">كهربائي</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="transmission">ناقل الحركة</Label>
                <Select value={formData.specifications.transmission} onValueChange={(value) => handleSpecificationChange('transmission', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر ناقل الحركة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="أوتوماتيك">أوتوماتيك</SelectItem>
                    <SelectItem value="يدوي">يدوي</SelectItem>
                    <SelectItem value="CVT">CVT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mileage">الكيلومترات</Label>
                <Input
                  id="mileage"
                  type="number"
                  min="0"
                  value={formData.specifications.mileage}
                  onChange={(e) => handleSpecificationChange('mileage', parseInt(e.target.value) || 0)}
                  placeholder="مثل: 50000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="color">اللون</Label>
                <Select value={formData.specifications.color} onValueChange={(value) => handleSpecificationChange('color', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر اللون" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="أبيض">أبيض</SelectItem>
                    <SelectItem value="أسود">أسود</SelectItem>
                    <SelectItem value="فضي">فضي</SelectItem>
                    <SelectItem value="رمادي">رمادي</SelectItem>
                    <SelectItem value="أحمر">أحمر</SelectItem>
                    <SelectItem value="أزرق">أزرق</SelectItem>
                    <SelectItem value="أخضر">أخضر</SelectItem>
                    <SelectItem value="بني">بني</SelectItem>
                    <SelectItem value="ذهبي">ذهبي</SelectItem>
                    <SelectItem value="بيج">بيج</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="condition">حالة السيارة</Label>
                <Select value={formData.specifications.condition} onValueChange={(value) => handleSpecificationChange('condition', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ممتاز">ممتاز</SelectItem>
                    <SelectItem value="جيد جداً">جيد جداً</SelectItem>
                    <SelectItem value="جيد">جيد</SelectItem>
                    <SelectItem value="مقبول">مقبول</SelectItem>
                    <SelectItem value="يحتاج صيانة">يحتاج صيانة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* الصور */}
          <div className="space-y-4">
            <h3 className="text-lg">صور السيارة</h3>
            <ImageUploader
              images={formData.images}
              onImagesChange={handleImagesChange}
              onRemoveImage={handleRemoveImage}
              loading={uploadingImages}
            />
          </div>

          {/* الوصف */}
          <div className="space-y-2">
            <Label htmlFor="description">وصف السيارة</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="اكتب وصفاً تفصيلياً عن السيارة..."
              rows={4}
            />
          </div>

          {/* أزرار الحفظ والإلغاء */}
          <div className="flex gap-4 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading || uploadingImages}
            >
              إلغاء
            </Button>
            <Button 
              type="submit" 
              disabled={loading || uploadingImages}
              className="min-w-[120px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin ml-2" />
                  جاري الحفظ...
                </>
              ) : (
                car ? "تحديث السيارة" : "إضافة السيارة"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}