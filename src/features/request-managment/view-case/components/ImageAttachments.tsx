import { Button } from "@/components/ui/button";
import TabButton from "@/components/ui/custom/tab-button";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import { iconMap } from "@/utils/icon-map";
import { CircleX, Trash, UserIcon } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { AiTwotoneThunderbolt } from "react-icons/ai";
import { Canvas, FabricImage, IText, PencilBrush, Rect } from "fabric";
import AttachImageModal from "./AttachImage";
import {
  useGetRequestDocumentsQuery,
  useUploadRequestDocumentMutation,
  useDeleteRequestDocumentMutation,
} from "@/store/request-management/requestManagementApiSlice";
import ImageSkeleton from "@/components/ui/skeleton/ImageSkeleton";
import { toastApi } from "@/components/toast/ToastProvider";
import { getDocumentDisplayFileName, handleError } from "@/utils/shared.utils";
import SubmitButton from "@/components/ui/custom/submit-button";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { RequestStatuses } from "@/data/enums/request-management.enums";
import { handleDocumentDownload } from "@/utils/documents.utils";
import EmptyState from "@/components/ui/custom/empty-state";

interface ImageAttachmentsProps {
  requestId: string;
  status: string;
}

const ImageAttachments: React.FC<ImageAttachmentsProps> = ({
  requestId,
  status,
}) => {
  const [activeTab, setActiveTab] = useState("original");
  const [originalIndex, setOriginalIndex] = useState(0);
  const [editedIndex, setEditedIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvas, setCanvas] = useState<Canvas | null>(null);
  const [zoom, setZoom] = useState(1);
  const [drawingMode, setDrawingMode] = useState(false);
  const [cropMode, setCropMode] = useState(false);
  const [cropRect, setCropRect] = useState<Rect | null>(null);
  const [originalImage, setOriginalImage] = useState<FabricImage | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [pendingPreviewUrls, setPendingPreviewUrls] = useState<string[]>([]);
  const [pendingPreviewIndex, setPendingPreviewIndex] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [lastUploadedId, setLastUploadedId] = useState<string | null>(null);

  const documentType =
    activeTab === "original"
      ? "ORIGINAL"
      : activeTab === "finalised"
      ? "FINALISED"
      : "EDITED";

  const canEdit = ![
    RequestStatuses.COMPLETED_NOT_MANUFACTURE,
    RequestStatuses.COMPLETED,
    RequestStatuses.APPROVED,
    RequestStatuses.UNSUBMITTED,
  ].includes(status as RequestStatuses);

  const {
    data: documentsData,
    isLoading: isDocsLoading,
    refetch: refetchDocuments,
  } = useGetRequestDocumentsQuery(
    {
      requestId,
      requestDocumentType: documentType,
    },
    { skip: !requestId }
  );

  const isOriginal = activeTab === "original";

  const serverImages = (documentsData?.data || []).map((item: any) => ({
    id: item.id,
    name: item.filename,
    url: item.downloadUrl,
    uploadedBy: item.uploaded,
    mimetype: item.mimetype,
    key: item.key,
  }));

  const currentIndex = isOriginal ? originalIndex : editedIndex;
  const setCurrentIndex = isOriginal ? setOriginalIndex : setEditedIndex;

  const currentImage = serverImages[currentIndex] || null;

  const [uploadDocument] = useUploadRequestDocumentMutation();
  const [deleteDocument] = useDeleteRequestDocumentMutation();

  const ChevronLeftIcon = iconMap["ChevronLeft"];
  const ChevronRightIcon = iconMap["ChevronRight"];
  const ExpandIcon = iconMap["Expand"];
  const PlusIcon = iconMap["Plus"];
  const EditIcon = iconMap["Edit"];
  const ZoomInIcon = iconMap["ZoomIn"];
  const ZoomOutIcon = iconMap["ZoomOut"];
  const CropIcon = iconMap["Crop"];
  const TypeIcon = iconMap["Type"];
  const PenToolIcon = iconMap["PenTool"];
  const CheckIcon = iconMap["Check"];
  const XIcon = iconMap["X"];

  const getDeleteModalDescription = () => {
    if (!currentImage) return "Are you sure you want to delete this image?";
    return `This will permanently delete: ${getDocumentDisplayFileName(
      currentImage.name,
      40
    )}`;
  };
  useEffect(() => {
    if (!lastUploadedId) return;
    if (!documentsData?.data) return;

    const list = documentsData.data;
    const idx = list.findIndex((doc: any) => doc.id === lastUploadedId);

    if (idx !== -1) {
      setEditedIndex(idx);
      setLastUploadedId(null);
    }
  }, [documentsData, lastUploadedId]);

  const handleUpload = async () => {
    if (!pendingFiles.length) {
      toastApi.error("Please select files before uploading.");
      return;
    }

    try {
      const formData = new FormData();
      pendingFiles.forEach((file) => formData.append("files", file));
      formData.append("request_id", String(requestId));
      formData.append("request_document_type", documentType);

      const response = await uploadDocument(formData).unwrap();

      if (response.success || response.statusCode === 201) {
        await refetchDocuments();
        toastApi.success("Images uploaded successfully!");
      }

      handleModalClose();
    } catch (error) {
      handleError(error);
    }
  };

  useEffect(() => {
    if (!canvasRef.current || !isEditMode || !isExpanded) return;
    if (canvas) return;

    const fabricCanvas = new Canvas(canvasRef.current, {
      width: 900,
      height: 600,
      backgroundColor: "#f0f0f0",
    });

    const loadImage = async () => {
      if (!currentImage?.url) return;

      try {
        const img = await FabricImage.fromURL(currentImage.url, {
          crossOrigin: "anonymous",
        });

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
      } catch (error) {
        console.error("Failed to load image", error);
      }
    };

    loadImage();

    const brush = new PencilBrush(fabricCanvas);
    brush.color = "red";
    brush.width = 3;
    fabricCanvas.freeDrawingBrush = brush;

    setCanvas(fabricCanvas);

    return () => {
      fabricCanvas.dispose();
    };
  }, [isEditMode, isExpanded]);

  const handleEditClick = () => {
    setIsEditMode(true);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setDrawingMode(false);
    setCropMode(false);
    setZoom(1);
    if (canvas) {
      canvas.dispose();
      setCanvas(null);
    }
  };

  function dataURLToBlob(dataUrl: string) {
    const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }

  const handleSaveEdit = async () => {
    if (!canvas) return;

    if (cropMode) exitCropMode();

    const currentZoom = canvas.getZoom();
    canvas.setZoom(1);

    const dataURL = canvas.toDataURL({
      format: "png",
      quality: 1,
      multiplier: 1,
    });

    canvas.setZoom(currentZoom);

    const blob = dataURLToBlob(dataURL);

    const file = new File([blob], `edited-${Date.now()}.png`, {
      type: "image/png",
    });

    try {
      const formData = new FormData();
      formData.append("files", file);
      formData.append("request_id", String(requestId));
      formData.append("request_document_type", "EDITED");

      const response = await uploadDocument(formData).unwrap();

      if (response.success || response.statusCode === 201) {
        const uploadedId = response?.data?.[0]?.id;
        setLastUploadedId(uploadedId);
        await refetchDocuments();
        toastApi.success("Edited image saved successfully.");

        setIsEditMode(false);
        setActiveTab("edited");

        setDrawingMode(false);
        setCropMode(false);
        setZoom(1);

        if (canvas) {
          canvas.dispose();
          setCanvas(null);
        }
      }
    } catch (error) {
      handleError(error);
    }
  };

  const handleZoomIn = () => {
    if (!canvas) return;
    const newZoom = Math.min(zoom * 1.2, 5);
    canvas.setZoom(newZoom);
    setZoom(newZoom);
    canvas.renderAll();
  };

  const handleZoomOut = () => {
    if (!canvas) return;
    const newZoom = Math.max(zoom / 1.2, 0.5);
    canvas.setZoom(newZoom);
    setZoom(newZoom);
    canvas.renderAll();
  };

  const handleResetZoom = () => {
    if (!canvas) return;
    canvas.setZoom(1);
    setZoom(1);
    canvas.renderAll();
  };

  const toggleDrawingMode = () => {
    if (!canvas) return;

    if (cropMode) {
      exitCropMode();
    }

    canvas.isDrawingMode = !canvas.isDrawingMode;
    setDrawingMode(canvas.isDrawingMode);

    if (canvas.isDrawingMode) {
      canvas.selection = false;
    } else {
      canvas.selection = true;
    }
  };

  const addText = () => {
    if (!canvas) return;

    if (drawingMode) {
      canvas.isDrawingMode = false;
      setDrawingMode(false);
    }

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

  const startCropMode = () => {
    if (!canvas || !originalImage) return;

    if (drawingMode) {
      canvas.isDrawingMode = false;
      setDrawingMode(false);
    }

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

  const applyCrop = () => {
    if (!canvas || !cropRect || !originalImage) return;

    const imgLeft = originalImage.left!;
    const imgTop = originalImage.top!;
    const imgScaleX = originalImage.scaleX!;
    const imgScaleY = originalImage.scaleY!;

    const cropLeft = (cropRect.left! - imgLeft) / imgScaleX;
    const cropTop = (cropRect.top! - imgTop) / imgScaleY;
    const cropWidth = (cropRect.width! * cropRect.scaleX!) / imgScaleX;
    const cropHeight = (cropRect.height! * cropRect.scaleY!) / imgScaleY;

    originalImage.set({
      cropX: cropLeft,
      cropY: cropTop,
      width: cropWidth,
      height: cropHeight,
    });

    canvas.remove(cropRect);
    canvas.renderAll();

    setCropRect(null);
    setCropMode(false);
  };

  const exitCropMode = () => {
    if (!canvas || !cropRect) return;

    canvas.remove(cropRect);
    canvas.renderAll();

    setCropRect(null);
    setCropMode(false);
  };

  const changePenColor = (color: string) => {
    if (!canvas || !canvas.freeDrawingBrush) return;
    canvas.freeDrawingBrush.color = color;
  };

  const changePenWidth = (width: number) => {
    if (!canvas || !canvas.freeDrawingBrush) return;
    canvas.freeDrawingBrush.width = width;
  };

  const tabs = [
    {
      key: "original",
      label: status === RequestStatuses.UNSUBMITTED ? "Images" : "Original",
      icon: AiTwotoneThunderbolt,
    },
  ];
  if (status !== RequestStatuses.UNSUBMITTED) {
    tabs.push({
      key: "edited",
      label: "Edited",
      icon: UserIcon,
    });
  }
  if (status === RequestStatuses.COMPLETED) {
    tabs.push({
      key: "finalised",
      label: "Finalised",
      icon: UserIcon,
    });
  }
  const handleNext = () => {
    if (currentIndex < serverImages.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const changeTextColor = (color: string) => {
    if (!canvas) return;
    const activeObj = canvas.getActiveObject();
    if (activeObj && activeObj.type === "i-text") {
      activeObj.set({ fill: color });
      canvas.renderAll();
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    pendingPreviewUrls.forEach((url) => URL.revokeObjectURL(url));

    const urls = files.map((f) => URL.createObjectURL(f));

    setPendingFiles(files);
    setPendingPreviewUrls(urls);
    setPendingPreviewIndex(0);
    setIsModalOpen(true);

    event.target.value = "";
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleModalClose = () => {
    setIsModalOpen(false);

    pendingPreviewUrls.forEach((url) => URL.revokeObjectURL(url));

    setTimeout(() => {
      setPendingFiles([]);
      setPendingPreviewUrls([]);
      setPendingPreviewIndex(0);
    }, 200);
  };

  const handleDeleteDocument = async () => {
    if (!documentToDelete) return;

    try {
      setIsDeleting(true);

      const response = await deleteDocument({
        requestDocumentId: documentToDelete,
        requestId,
      }).unwrap();

      if (response?.success || response?.statusCode === 200) {
        toastApi.success(
          response?.data?.message || "Document deleted successfully."
        );

        await refetchDocuments();

        setCurrentIndex((prev) => (prev > 0 ? prev - 1 : 0));
      } else {
        toastApi.error("Failed to delete document. Please try again.");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsDeleting(false);
      setDocumentToDelete(null);
      setConfirmModalOpen(false);
    }
  };

  const deleteSelectedObject = () => {
    if (!canvas) return;
    const activeObj = canvas.getActiveObject();
    if (activeObj) {
      canvas.remove(activeObj);
      canvas.discardActiveObject();
      canvas.renderAll();
    }
  };

  if (isExpanded) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex flex-col">
        <div className="relative flex justify-between items-center px-8 py-4 gap-4">
          <SmallText className="text-white">
            {getDocumentDisplayFileName(currentImage?.name, 50) || "Untitled"}
          </SmallText>
          {isEditMode && (
            <div className="flex gap-2 items-center p-2 mx-8">
              <TooltipProvider>
                <div className="flex gap-2 border-r border-gray-600 pr-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={handleZoomIn}
                        variant="outline"
                        size="sm"
                      >
                        <ZoomInIcon className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>Zoom In</p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={handleZoomOut}
                        variant="outline"
                        size="sm"
                      >
                        <ZoomOutIcon className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>Zoom Out</p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={handleResetZoom}
                        variant="outline"
                        size="sm"
                      >
                        {Math.round(zoom * 100)}%
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>Reset Zoom</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>

              <TooltipProvider>
                <div className="flex gap-1 border-r border-gray-600 pr-2">
                  {!cropMode && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          onClick={startCropMode}
                          variant="outline"
                          size="sm"
                        >
                          <CropIcon className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <p>Crop Image</p>
                      </TooltipContent>
                    </Tooltip>
                  )}

                  {cropMode && (
                    <>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            onClick={applyCrop}
                            variant="default"
                            size="sm"
                          >
                            <CheckIcon className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          <p>Apply Crop</p>
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            onClick={exitCropMode}
                            variant="outline"
                            size="sm"
                          >
                            <XIcon className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          <p>Cancel Crop</p>
                        </TooltipContent>
                      </Tooltip>
                    </>
                  )}
                </div>
              </TooltipProvider>

              <TooltipProvider>
                <div className="border-r border-gray-600 pr-2 flex items-center space-x-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button onClick={addText} variant="outline" size="sm">
                        <TypeIcon className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>Add Text</p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={deleteSelectedObject}
                        variant="outline"
                        size="sm"
                      >
                        <CircleX className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>Delete Selected</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TooltipProvider>

              <div className="flex gap-2 items-center border-r border-gray-600 pr-2">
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
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <input
                          type="color"
                          defaultValue="#ff0000"
                          onChange={(e) => changePenColor(e.target.value)}
                          className="w-8 h-8 cursor-pointer rounded-md overflow-hidden"
                        />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <p>Pen Color</p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <input
                          type="range"
                          min="1"
                          max="20"
                          defaultValue="3"
                          onChange={(e) =>
                            changePenWidth(Number(e.target.value))
                          }
                          className="w-20 cursor-pointer"
                        />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <p>Pen Width</p>
                      </TooltipContent>
                    </Tooltip>
                  </>
                )}
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="flex items-center justify-center">
                      <input
                        type="color"
                        defaultValue="#000000"
                        onChange={(e) => changeTextColor(e.target.value)}
                        className="w-8 h-8 cursor-pointer rounded-md overflow-hidden"
                      />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    <p>Text Color</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}

          <div className="space-x-2 flex items-center">
            {isEditMode ? (
              <>
                <Button variant="secondary" onClick={handleCancelEdit}>
                  <CircleX /> Cancel
                </Button>
                <SubmitButton onClick={handleSaveEdit}>Save Edit</SubmitButton>
              </>
            ) : (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Button
                        variant="secondary"
                        onClick={() =>
                          handleDocumentDownload(
                            currentImage.key,
                            currentImage.name,
                            currentImage.mimetype
                          )
                        }
                        title="Download Image"
                      >
                        <iconMap.Download className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <SmallText>Dowload image</SmallText>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <Button
                  variant="secondary"
                  onClick={() => setIsExpanded(false)}
                >
                  <CircleX /> Close
                </Button>
                {canEdit && (
                  <Button onClick={handleEditClick}>
                    <EditIcon className="w-4 h-4" />
                    Edit Image
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex-1 relative flex justify-center px-8">
          {isEditMode ? (
            <div className="border rounded-lg overflow-auto bg-gray-100 flex items-center justify-center h-[92%] mt-1">
              <canvas ref={canvasRef} />
            </div>
          ) : (
            <>
              <div className="w-[90%] mt-5 h-[80vh] bg-gray-100 rounded-lg overflow-auto flex items-center justify-center">
                <img
                  src={currentImage?.url}
                  alt={currentImage?.name || "Untitled"}
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
              </div>

              {currentIndex > 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={handlePrev}
                        className="absolute left-8 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full flex justify-center items-center bg-white/20 hover:bg-opacity-100 text-white shadow-lg transition-all"
                      >
                        <ChevronLeftIcon />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="left">Previous Image</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}

              {currentIndex < serverImages.length - 1 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={handleNext}
                        className="absolute right-8 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full flex justify-center items-center bg-white/20 hover:bg-opacity-100 text-white shadow-lg transition-all"
                      >
                        <ChevronRightIcon />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right">Next Image</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full border-b">
      <div className="px-8 border-b w-full flex">
        {tabs.map((data) => {
          const Icon = data.icon;
          return (
            <TabButton
              key={data.key}
              label={data.label}
              icon={<Icon />}
              isActive={activeTab === data.key}
              onClick={() => setActiveTab(data.key)}
              className="flex-1 !py-2"
            />
          );
        })}
      </div>
      <div className="p-4 px-8">
        {isDocsLoading && (
          <div className="flex flex-col items-center gap-4 w-full">
            <ImageSkeleton />
            <SmallText className="text-muted-foreground">
              Loading images...
            </SmallText>
          </div>
        )}

        {!isDocsLoading && serverImages.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-4 py-10">
            <EmptyState
              className="!py-2"
              title=""
              description="No Images Found"
            />
            {activeTab !== "edited" && activeTab !== "finalised" && (
              <Button onClick={triggerFileInput}>
                <PlusIcon /> Attach Pictures
              </Button>
            )}
          </div>
        )}
        {!isDocsLoading && serverImages.length > 0 && (
          <>
            <div className="text-center mb-4">
              <SmallText>
                {getDocumentDisplayFileName(currentImage?.name, 50) ||
                  "Untitled"}
              </SmallText>
              <ExtraSmallText variant="muted">
                Pic {currentIndex + 1} of {serverImages.length}
              </ExtraSmallText>
            </div>

            <div className="relative w-full aspect-video bg-gray-100 rounded-lg group mb-4">
              <img
                src={currentImage?.url}
                alt={currentImage?.name || "Untitled"}
                className="w-full h-full object-contain rounded-lg"
              />

              <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {status === RequestStatuses.UNSUBMITTED && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => {
                            if (!currentImage?.id) {
                              toastApi.error("Invalid image selected.");
                              return;
                            }
                            setDocumentToDelete(currentImage.id);
                            setConfirmModalOpen(true);
                          }}
                          className="bg-black/50 text-white rounded-full p-2 hover:bg-opacity-70 transition-colors"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top">Delete Image</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() =>
                          handleDocumentDownload(
                            currentImage.key,
                            currentImage.name,
                            currentImage.mimetype
                          )
                        }
                        className="bg-black/50 text-white rounded-full p-2 hover:bg-opacity-70 transition-colors"
                      >
                        <iconMap.Download className="w-4 h-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">Download Image</TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => setIsExpanded(true)}
                        className="bg-black/50 text-white rounded-full p-2 hover:bg-opacity-60 transition-colors"
                      >
                        <ExpandIcon className="w-4 h-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">Expand Image</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center justify-center gap-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className="h-8 w-8 rounded-full flex justify-center items-center border border-[#BED5FF] bg-[#F0F4FB] text-primary disabled:opacity-50"
                      >
                        <ChevronLeftIcon />
                      </button>
                    </TooltipTrigger>
                    {currentIndex > 0 && (
                      <TooltipContent side="top">Previous Image</TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={handleNext}
                        disabled={currentIndex === serverImages.length - 1}
                        className="h-8 w-8 rounded-full flex justify-center items-center border border-[#BED5FF] bg-[#F0F4FB] text-primary disabled:opacity-50"
                      >
                        <ChevronRightIcon />
                      </button>
                    </TooltipTrigger>
                    {currentIndex < serverImages.length - 1 && (
                      <TooltipContent side="top">Next Image</TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              </div>

              {activeTab !== "edited" && activeTab !== "finalised" && (
                <Button onClick={triggerFileInput}>
                  <PlusIcon /> Attach Pictures
                </Button>
              )}
            </div>
          </>
        )}
      </div>
      <input
        type="file"
        accept="image/*"
        multiple
        ref={fileInputRef}
        onChange={handleFileSelect}
        style={{ display: "none" }}
      />
      <AttachImageModal
        isOpen={isModalOpen}
        files={pendingFiles}
        previewUrls={pendingPreviewUrls}
        activeIndex={pendingPreviewIndex}
        setActiveIndex={setPendingPreviewIndex}
        onClose={handleModalClose}
        onUpload={handleUpload}
      />

      <ConfirmationModal
        open={isConfirmModalOpen}
        onOpenChange={setConfirmModalOpen}
        title="Confirm Deletion"
        description={getDeleteModalDescription()}
        onConfirm={handleDeleteDocument}
        onCancel={() => {
          setDocumentToDelete(null);
          setConfirmModalOpen(false);
        }}
        isConfirming={isDeleting}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default ImageAttachments;
