export interface Car {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  images: string[];
  specifications: {
    engine: string;
    fuelType: string;
    transmission: string;
    mileage: number;
    color: string;
    condition: string;
  };
  description: string;
  sold: boolean;
  createdAt: Date;
}

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}