import { useState, useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Camera, Upload, Link, X, Image as ImageIcon } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { toast } from "sonner@2.0.3";

interface ImageUploaderProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
}

export function ImageUploader({ images, onImagesChange }: ImageUploaderProps) {
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('file');
  const [newImageUrl, setNewImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64String = e.target?.result as string;
          onImagesChange([...images, base64String]);
        };
        reader.readAsDataURL(file);
      } else {
        toast.error("يرجى اختيار ملف صورة فقط");
      }
    });
  };

  const handleCameraCapture = (files: FileList | null) => {
    handleFileUpload(files);
  };

  const handleUrlAdd = () => {
    if (newImageUrl.trim()) {
      onImagesChange([...images, newImageUrl.trim()]);
      setNewImageUrl('');
    }
  };

  const removeImage = (index: number) => {
    onImagesChange(images.filter((_, i) => i !== index));
  };

  const addImageField = () => {
    onImagesChange([...images, ""]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={uploadMethod === 'file' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setUploadMethod('file')}
          >
            <Upload className="w-4 h-4 ml-2" />
            رفع ملف
          </Button>
          <Button
            type="button"
            variant={uploadMethod === 'url' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setUploadMethod('url')}
          >
            <Link className="w-4 h-4 ml-2" />
            رابط
          </Button>
        </div>
        <Label>صور السيارة</Label>
      </div>

      {uploadMethod === 'file' && (
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2"
          >
            <ImageIcon className="w-4 h-4" />
            اختر من المعرض
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center gap-2"
          >
            <Camera className="w-4 h-4" />
            التقط صورة
          </Button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files)}
          />
          
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleCameraCapture(e.target.files)}
          />
        </div>
      )}

      {uploadMethod === 'url' && (
        <div className="flex gap-2">
          <Button
            type="button"
            onClick={handleUrlAdd}
            size="sm"
            disabled={!newImageUrl.trim()}
          >
            إضافة
          </Button>
          <Input
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="text-right"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleUrlAdd();
              }
            }}
          />
        </div>
      )}

      {/* عرض الصور */}
      {images.length > 0 && (
        <div className="space-y-4">
          <Label>الصور المضافة ({images.length})</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <div className="aspect-video overflow-hidden rounded-lg border">
                  {image ? (
                    <ImageWithFallback
                      src={image}
                      alt={`صورة ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <ImageIcon className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeImage(index)}
                >
                  <X className="w-4 h-4" />
                </Button>
                
                {!image && uploadMethod === 'url' && (
                  <Input
                    value={image}
                    onChange={(e) => {
                      const newImages = [...images];
                      newImages[index] = e.target.value;
                      onImagesChange(newImages);
                    }}
                    placeholder="رابط الصورة"
                    className="mt-2 text-right text-xs"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {uploadMethod === 'url' && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addImageField}
          className="w-full"
        >
          إضافة مكان صورة جديد
        </Button>
      )}

      {images.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <ImageIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">
            {uploadMethod === 'file' 
              ? 'اضغط على الأزرار أعلاه لإضافة صور من الجهاز أو الكاميرا'
              : 'أضف رابط صورة أو اضغط على "إضافة مكان صورة جديد"'
            }
          </p>
        </div>
      )}
    </div>
  );
}