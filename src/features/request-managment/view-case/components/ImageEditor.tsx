import React, { useRef, useEffect, useState } from "react";
import { Canvas, FabricImage, IText, PencilBrush, Rect } from "fabric";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { iconMap } from "@/utils/icon-map";
import { SmallText } from "@/components/ui/custom/typography";

interface ImageEditorProps {
  imageUrl: string;
  imageName: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (editedImageUrl: string) => void;
}

const ImageEditor: React.FC<ImageEditorProps> = ({
  imageUrl,
  imageName,
  isOpen,
  onClose,
  onSave,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvas, setCanvas] = useState<Canvas | null>(null);
  const [zoom, setZoom] = useState(1);
  const [drawingMode, setDrawingMode] = useState(false);
  const [cropMode, setCropMode] = useState(false);
  const [cropRect, setCropRect] = useState<Rect | null>(null);
  const [originalImage, setOriginalImage] = useState<FabricImage | null>(null);

  const ZoomInIcon = iconMap["ZoomIn"];
  const ZoomOutIcon = iconMap["ZoomOut"];
  const CropIcon = iconMap["Crop"];
  const TypeIcon = iconMap["Type"];
  const PenToolIcon = iconMap["PenTool"];
  const CheckIcon = iconMap["Check"];
  const XIcon = iconMap["X"];

  // Initialize canvas and load image
  useEffect(() => {
    if (!canvasRef.current || !isOpen) return;

    const fabricCanvas = new Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: "#f0f0f0",
    });

    // Load image
    FabricImage.fromURL(imageUrl).then((img) => {
      // Scale image to fit canvas
      const scale = Math.min(
        fabricCanvas.width! / img.width!,
        fabricCanvas.height! / img.height!,
        1
      );
      img.scale(scale);
      fabricCanvas.add(img);
      fabricCanvas.centerObject(img);
      fabricCanvas.renderAll();
      setOriginalImage(img);
    });

    // Setup pen brush
    const brush = new PencilBrush(fabricCanvas);
    brush.color = "red";
    brush.width = 3;
    fabricCanvas.freeDrawingBrush = brush;

    setCanvas(fabricCanvas);

    return () => {
      fabricCanvas.dispose();
    };
  }, [imageUrl, isOpen]);

  // Zoom In
  const handleZoomIn = () => {
    if (!canvas) return;
    const newZoom = Math.min(zoom * 1.2, 5);
    canvas.setZoom(newZoom);
    setZoom(newZoom);
    canvas.renderAll();
  };

  // Zoom Out
  const handleZoomOut = () => {
    if (!canvas) return;
    const newZoom = Math.max(zoom / 1.2, 0.5);
    canvas.setZoom(newZoom);
    setZoom(newZoom);
    canvas.renderAll();
  };

  // Reset Zoom
  const handleResetZoom = () => {
    if (!canvas) return;
    canvas.setZoom(1);
    setZoom(1);
    canvas.renderAll();
  };

  // Toggle Drawing Mode (Pen)
  const toggleDrawingMode = () => {
    if (!canvas) return;

    // Exit crop mode if active
    if (cropMode) {
      exitCropMode();
    }

    canvas.isDrawingMode = !canvas.isDrawingMode;
    setDrawingMode(canvas.isDrawingMode);

    // Disable selection when drawing
    if (canvas.isDrawingMode) {
      canvas.selection = false;
    } else {
      canvas.selection = true;
    }
  };

  // Add Text
  const addText = () => {
    if (!canvas) return;

    // Exit drawing mode
    if (drawingMode) {
      canvas.isDrawingMode = false;
      setDrawingMode(false);
    }

    // Exit crop mode
    if (cropMode) {
      exitCropMode();
    }

    const text = new IText("Edit this text", {
      left: 100,
      top: 100,
      fontSize: 30,
      fill: "black",
      fontFamily: "Arial",
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
  };

  // Start Crop Mode
  const startCropMode = () => {
    if (!canvas || !originalImage) return;

    // Exit drawing mode
    if (drawingMode) {
      canvas.isDrawingMode = false;
      setDrawingMode(false);
    }

    // Create crop rectangle
    const rect = new Rect({
      left: originalImage.left! - 100,
      top: originalImage.top! - 100,
      width: 200,
      height: 200,
      fill: "rgba(255, 255, 255, 0.3)",
      stroke: "blue",
      strokeWidth: 2,
      strokeDashArray: [5, 5],
      cornerColor: "blue",
      cornerSize: 10,
      transparentCorners: false,
      lockRotation: true,
    });

    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.renderAll();

    setCropRect(rect);
    setCropMode(true);
  };

  // Apply Crop
  const applyCrop = () => {
    if (!canvas || !cropRect || !originalImage) return;

    // Calculate crop coordinates relative to image
    const imgLeft = originalImage.left!;
    const imgTop = originalImage.top!;
    const imgScaleX = originalImage.scaleX!;
    const imgScaleY = originalImage.scaleY!;

    const cropLeft = (cropRect.left! - imgLeft) / imgScaleX;
    const cropTop = (cropRect.top! - imgTop) / imgScaleY;
    const cropWidth = (cropRect.width! * cropRect.scaleX!) / imgScaleX;
    const cropHeight = (cropRect.height! * cropRect.scaleY!) / imgScaleY;

    // Apply crop to image
    originalImage.set({
      cropX: cropLeft,
      cropY: cropTop,
      width: cropWidth,
      height: cropHeight,
    });

    // Remove crop rectangle
    canvas.remove(cropRect);
    canvas.renderAll();

    setCropRect(null);
    setCropMode(false);
  };

  // Exit Crop Mode
  const exitCropMode = () => {
    if (!canvas || !cropRect) return;

    canvas.remove(cropRect);
    canvas.renderAll();

    setCropRect(null);
    setCropMode(false);
  };

  // Save edited image
  const handleSave = () => {
    if (!canvas) return;

    // Exit crop mode if active
    if (cropMode) {
      exitCropMode();
    }

    // Reset zoom for export
    const currentZoom = canvas.getZoom();
    canvas.setZoom(1);

    const editedImageUrl = canvas.toDataURL({
      format: "png",
      quality: 1,
      multiplier: 1,
    });

    // Restore zoom
    canvas.setZoom(currentZoom);

    onSave(editedImageUrl);
    onClose();
  };

  // Change pen color
  const changePenColor = (color: string) => {
    if (!canvas || !canvas.freeDrawingBrush) return;
    canvas.freeDrawingBrush.color = color;
  };

  // Change pen width
  const changePenWidth = (width: number) => {
    if (!canvas || !canvas.freeDrawingBrush) return;
    canvas.freeDrawingBrush.width = width;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh]">
        <div className="flex flex-col gap-4">
          {/* Header */}
          <div className="flex justify-between items-center">
            <SmallText className="font-semibold">{imageName}</SmallText>
            <div className="flex gap-2">
              <Button onClick={handleSave} size="sm">
                Save Changes
              </Button>
              <Button onClick={onClose} variant="outline" size="sm">
                Cancel
              </Button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex gap-2 items-center p-2 border rounded-lg bg-gray-50">
            {/* Zoom Controls */}
            <div className="flex gap-1 border-r pr-2">
              <Button
                onClick={handleZoomIn}
                variant="outline"
                size="sm"
                title="Zoom In"
              >
                <ZoomInIcon className="w-4 h-4" />
              </Button>
              <Button
                onClick={handleZoomOut}
                variant="outline"
                size="sm"
                title="Zoom Out"
              >
                <ZoomOutIcon className="w-4 h-4" />
              </Button>
              <Button onClick={handleResetZoom} variant="outline" size="sm">
                {Math.round(zoom * 100)}%
              </Button>
            </div>

            {/* Crop Controls */}
            <div className="flex gap-1 border-r pr-2">
              {!cropMode ? (
                <Button
                  onClick={startCropMode}
                  variant="outline"
                  size="sm"
                  title="Crop Image"
                >
                  <CropIcon className="w-4 h-4" />
                </Button>
              ) : (
                <>
                  <Button
                    onClick={applyCrop}
                    variant="default"
                    size="sm"
                    title="Apply Crop"
                  >
                    <CheckIcon className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={exitCropMode}
                    variant="outline"
                    size="sm"
                    title="Cancel Crop"
                  >
                    <XIcon className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>

            {/* Text Tool */}
            <div className="border-r pr-2">
              <Button
                onClick={addText}
                variant="outline"
                size="sm"
                title="Add Text"
              >
                <TypeIcon className="w-4 h-4" />
              </Button>
            </div>

            {/* Pen Tool */}
            <div className="flex gap-2 items-center border-r pr-2">
              <Button
                onClick={toggleDrawingMode}
                variant={drawingMode ? "default" : "outline"}
                size="sm"
                title="Pen Tool"
              >
                <PenToolIcon className="w-4 h-4" />
              </Button>
              {drawingMode && (
                <>
                  <input
                    type="color"
                    defaultValue="#ff0000"
                    onChange={(e) => changePenColor(e.target.value)}
                    className="w-8 h-8 cursor-pointer"
                    title="Pen Color"
                  />
                  <input
                    type="range"
                    min="1"
                    max="20"
                    defaultValue="3"
                    onChange={(e) => changePenWidth(Number(e.target.value))}
                    className="w-20"
                    title="Pen Width"
                  />
                </>
              )}
            </div>
          </div>

          {/* Canvas Area */}
          <div
            className="border rounded-lg overflow-auto bg-gray-100 flex items-center justify-center"
            style={{ height: "600px" }}
          >
            <canvas ref={canvasRef} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImageEditor;
