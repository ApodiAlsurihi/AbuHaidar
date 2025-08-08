import { motion } from "motion/react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Search, Sparkles, TrendingUp, Shield, Clock } from "lucide-react";
import { cn } from "./ui/utils";

interface HeroSectionProps {
  onSearchFocus?: () => void;
  onGetStarted?: () => void;
  isAdmin?: boolean;
  totalCars?: number;
  availableCars?: number;
}

export function HeroSection({ 
  onSearchFocus, 
  onGetStarted, 
  isAdmin = false,
  totalCars = 0,
  availableCars = 0 
}: HeroSectionProps) {
  const features = [
    {
      icon: Shield,
      title: "ضمان الجودة",
      description: "سيارات مفحوصة ومضمونة"
    },
    {
      icon: TrendingUp,
      title: "أسعار منافسة",
      description: "أفضل الأسعار في السوق"
    },
    {
      icon: Clock,
      title: "خدمة سريعة",
      description: "استجابة فورية لطلباتكم"
    }
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      {/* Background decorations */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-12">
        <div className="w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>
      <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12">
        <div className="w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative container mx-auto px-4 py-16 lg:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge 
              variant="secondary" 
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary/10 text-primary border-primary/20"
            >
              <Sparkles className="w-4 h-4" />
              {isAdmin ? "وضع المدير" : "أفضل معرض سيارات"}
              <span className="animate-pulse">✨</span>
            </Badge>
          </motion.div>

          {/* Main heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-4"
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
              حراج أبو حيدر العولقي
            </h1>
            <div className="text-xl md:text-2xl lg:text-3xl font-semibold text-accent">
              خلو الناس يسوقو
            </div>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-foreground-secondary max-w-2xl mx-auto leading-relaxed"
          >
            اكتشف مجموعتنا الواسعة من السيارات المميزة بأفضل الأسعار والجودة العالية. 
            نحن نقدم لك تجربة شراء استثنائية مع ضمان الجودة والشفافية.
          </motion.p>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap justify-center gap-6 md:gap-8"
          >
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-primary">
                {totalCars}+
              </div>
              <div className="text-sm text-muted-foreground">سيارة في المعرض</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-success">
                {availableCars}+
              </div>
              <div className="text-sm text-muted-foreground">متاحة للبيع</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-accent">
                100%
              </div>
              <div className="text-sm text-muted-foreground">رضا العملاء</div>
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              size="lg"
              onClick={onSearchFocus}
              className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 group"
            >
              <Search className="w-5 h-5 ml-2 group-hover:scale-110 transition-transform" />
              ابحث عن سيارتك المثالية
            </Button>
            
            {isAdmin && (
              <Button
                variant="outline"
                size="lg"
                onClick={onGetStarted}
                className="border-2 px-8 py-3 rounded-xl font-semibold hover:bg-muted/50 transition-all duration-300"
              >
                إدارة المعرض
              </Button>
            )}
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                className="group"
              >
                <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1 h-3 bg-muted-foreground/50 rounded-full mt-2"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}