import React, { useState, useEffect, useCallback } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronLeft } from "lucide-react";

interface ProductType {
  id: string;
  name: string;
}

interface ProductTypeFilterViewProps {
  onBack: () => void;
  productTypes: ProductType[];
  onFilterChange: (selectedTypes: string[] | null) => void;
  currentSelectedProductTypes: string[];
}

const ProductTypeFilterView: React.FC<ProductTypeFilterViewProps> = ({
  onBack,
  productTypes,
  onFilterChange,
  currentSelectedProductTypes,
}) => {
  const [selectedProductTypes, setSelectedProductTypes] = useState<string[]>(
    currentSelectedProductTypes
  );

  useEffect(() => {
    setSelectedProductTypes(currentSelectedProductTypes);
  }, [currentSelectedProductTypes]);

  const handleCheckboxChange = useCallback(
    (productTypeName: string, checked: boolean) => {
      let updatedSelectedTypes: string[];
      if (checked) {
        updatedSelectedTypes = [...selectedProductTypes, productTypeName];
      } else {
        updatedSelectedTypes = selectedProductTypes.filter(
          (type) => type !== productTypeName
        );
      }
      setSelectedProductTypes(updatedSelectedTypes);
      onFilterChange(
        updatedSelectedTypes.length > 0 ? updatedSelectedTypes : null
      );
    },
    [selectedProductTypes, onFilterChange]
  );

  return (
    <div>
      <div className="flex items-center gap-3 mb-4 border-b pb-4">
        <div onClick={onBack} className="cursor-pointer">
          <ChevronLeft className="h-5 w-5" />
        </div>
        <h3 className="font-medium">Filter by Product Type</h3>
      </div>
      <div className="space-y-6 max-h-60 overflow-y-auto pr-2">
        {productTypes.length > 0 ? (
          productTypes.map((type) => (
            <div key={type.id} className="flex items-center space-x-2">
              <Checkbox
                id={`product-${type.id}`}
                checked={selectedProductTypes.includes(type.name)}
                onCheckedChange={(checked) =>
                  handleCheckboxChange(type.name, Boolean(checked))
                }
              />
              <label
                htmlFor={`product-${type.id}`}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {type.name}
              </label>
            </div>
          ))
        ) : (
          <p className="text-muted text-sm">No product types available.</p>
        )}
      </div>
    </div>
  );
};

export default ProductTypeFilterView;
