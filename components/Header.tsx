import { Car, User } from "lucide-react";
import { Button } from "./ui/button";

interface HeaderProps {
  isAdmin: boolean;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

export function Header({ isAdmin, onLoginClick, onLogoutClick }: HeaderProps) {
  return (
    <header className="bg-primary text-primary-foreground py-6 px-4">
      <div className="container mx-auto">
        <div className="flex justify-between items-center">
          <div className="text-center md:text-right">
            <h1 className="text-3xl md:text-4xl mb-2">حراج أبو حيدر العولقي</h1>
            <p className="text-lg opacity-90">خلو الناس يسوقو</p>
          </div>
          <div className="flex items-center gap-4">
            <Car className="w-12 h-12" />
            {isAdmin ? (
              <Button 
                variant="secondary" 
                onClick={onLogoutClick}
                className="mr-4"
              >
                تسجيل الخروج
              </Button>
            ) : (
              <Button 
                variant="secondary" 
                onClick={onLoginClick}
                className="mr-4"
              >
                <User className="w-4 h-4 ml-2" />
                دخول المدير
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}