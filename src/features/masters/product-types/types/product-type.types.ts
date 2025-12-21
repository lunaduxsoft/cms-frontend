export interface ProductType {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
}

export interface ProductTypeFormData {
  name: string;
  description: string;
}
