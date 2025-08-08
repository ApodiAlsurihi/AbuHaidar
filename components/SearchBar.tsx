import { forwardRef } from "react";
import { Input } from "./ui/input";
import { Search, X, Loader2, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { motion } from "motion/react";
import { cn } from "./ui/utils";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(({
  value,
  onChange,
  isLoading = false,
  placeholder = "ابحث...",
  className
}, ref) => {
  const handleClear = () => {
    onChange("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("relative max-w-2xl mx-auto", className)}
    >
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative bg-background-secondary border border-border rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5 z-10" />
          
          <Input
            ref={ref}
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              "pr-12 pl-16 h-14 text-right border-0 bg-transparent",
              "text-lg placeholder:text-muted-foreground/70",
              "focus:ring-2 focus:ring-primary/20 focus:ring-offset-0",
              "transition-all duration-300"
            )}
            dir="rtl"
          />
          
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
            {isLoading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="w-5 h-5 text-primary" />
              </motion.div>
            ) : value ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="h-8 w-8 p-0 hover:bg-muted rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              </Button>
            ) : (
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className="w-5 h-5 text-accent/60" />
              </motion.div>
            )}
          </div>
        </div>
      </div>
      
      {value && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-center"
        >
          <p className="text-sm text-muted-foreground">
            يمكنك البحث بالاسم، الماركة، الموديل، اللون، نوع الوقود أو السنة
          </p>
        </motion.div>
      )}

      {/* Search suggestions or recent searches could go here */}
      {!value && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 flex flex-wrap justify-center gap-2"
        >
          {["تويوتا", "2022", "كامري", "أبيض", "بنزين"].map((suggestion, index) => (
            <motion.button
              key={suggestion}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              onClick={() => onChange(suggestion)}
              className="px-3 py-1 text-xs bg-muted hover:bg-muted-hover text-muted-foreground hover:text-foreground rounded-full transition-colors"
            >
              {suggestion}
            </motion.button>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
});

SearchBar.displayName = "SearchBar";