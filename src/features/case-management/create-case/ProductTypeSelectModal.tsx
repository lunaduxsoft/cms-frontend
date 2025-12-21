import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import SearchSelect, { Option } from "@/components/ui/custom/search-select";

interface ProductTypeSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  productTypes: { id: string; name: string }[];
  onConfirm: (selectedProductId: string) => Promise<void>;
}

const ProductTypeSelectModal: React.FC<ProductTypeSelectModalProps> = ({
  isOpen,
  onClose,
  productTypes,
  onConfirm,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    if (!selectedProductId) return;

    setIsLoading(true);
    try {
      await onConfirm(selectedProductId);
      onClose();
    } catch (error: any) {
    } finally {
      setIsLoading(false);
    }
  };

  const options: Option[] = productTypes.map((type) => ({
    id: type.id,
    name: type.name,
    label: type.name,
    value: type.id,
  }));

  return (
    <Dialog open={isOpen} onOpenChange={() => !isLoading && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Select Product Type</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 px-4">
          <Label htmlFor="productType">Product Type</Label>
          <SearchSelect
            value={selectedProductId}
            onValueChange={(value) =>
              setSelectedProductId(Array.isArray(value) ? value[0] : value)
            }
            placeholder="Choose a product type"
            options={options}
            search
            disabled={isLoading}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            disabled={!selectedProductId || isLoading}
            onClick={handleConfirm}
          >
            {isLoading ? "Downloading..." : "Continue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProductTypeSelectModal;
