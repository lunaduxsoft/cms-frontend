import React, { useEffect, useRef, useState, useCallback } from "react";
import { ZoomIn, ZoomOut, Maximize2, RotateCw, Move, X } from "lucide-react";
import { TbArrowAutofitContent } from "react-icons/tb";

interface ImagePreviewerProps {
  previewImage?: string | null;
  onClose?: () => void;
  showFullscreenToggle?: boolean;
}

const ZOOM_STEP = 0.1;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 5;
const DOUBLE_CLICK_RESET_ZOOM = 1;
const CONTAINER_HEIGHT = "65vh";

const ImagePreviewer: React.FC<ImagePreviewerProps> = ({
  previewImage,
  showFullscreenToggle = true,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [touchDistance, setTouchDistance] = useState<number | null>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = Boolean(document.fullscreenElement);
      setIsFullscreen(isCurrentlyFullscreen);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        [
          "Equal",
          "Minus",
          "Digit0",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Escape",
        ].includes(e.code)
      ) {
        switch (e.code) {
          case "Equal":
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              handleZoomIn();
            }
            break;
          case "Minus":
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              handleZoomOut();
            }
            break;
          case "Digit0":
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              handleReset();
            }
            break;
          case "ArrowUp":
          case "ArrowDown":
          case "ArrowLeft":
          case "ArrowRight":
            if (scale > 1) {
              e.preventDefault();
              handleArrowKeyPan(e.code);
            }
            break;
          case "Escape":
            if (!document.fullscreenElement) {
              handleReset();
            }
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [scale, position]);

  const handleArrowKeyPan = (code: string) => {
    const PAN_AMOUNT = 50;
    setPosition((prev) => {
      switch (code) {
        case "ArrowUp":
          return { ...prev, y: prev.y + PAN_AMOUNT };
        case "ArrowDown":
          return { ...prev, y: prev.y - PAN_AMOUNT };
        case "ArrowLeft":
          return { ...prev, x: prev.x + PAN_AMOUNT };
        case "ArrowRight":
          return { ...prev, x: prev.x - PAN_AMOUNT };
        default:
          return prev;
      }
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let timeoutId: NodeJS.Timeout;
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();

      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const rect = container.getBoundingClientRect();
        const offsetX = e.clientX - rect.left - rect.width / 2;
        const offsetY = e.clientY - rect.top - rect.height / 2;
        const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;

        setScale((prev) => {
          const next = Math.min(Math.max(prev + delta, MIN_ZOOM), MAX_ZOOM);
          setPosition((p) => ({
            x: p.x - offsetX * delta,
            y: p.y - offsetY * delta,
          }));
          return next;
        });
      }, 10);
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheel);
      clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const distance = getTouchDistance(e.touches);
        setTouchDistance(distance);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && touchDistance !== null) {
        e.preventDefault();
        const newDistance = getTouchDistance(e.touches);
        const scaleChange = newDistance / touchDistance;

        setScale((prev) => {
          const newScale = Math.min(
            Math.max(prev * scaleChange, MIN_ZOOM),
            MAX_ZOOM
          );
          return newScale;
        });

        setTouchDistance(newDistance);
      }
    };

    const handleTouchEnd = () => {
      setTouchDistance(null);
    };

    container.addEventListener("touchstart", handleTouchStart);
    container.addEventListener("touchmove", handleTouchMove, {
      passive: false,
    });
    container.addEventListener("touchend", handleTouchEnd);

    return () => {
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleTouchEnd);
    };
  }, [touchDistance]);

  const getTouchDistance = (touches: TouchList): number => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - ZOOM_STEP, MIN_ZOOM));
  }, []);

  const handleFitToScreen = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setRotation(0);
  }, []);

  const handleRotate = useCallback(() => {
    setRotation((prev) => (prev + 90) % 360);
  }, []);

  const handleReset = useCallback(() => {
    setScale(DOUBLE_CLICK_RESET_ZOOM);
    setPosition({ x: 0, y: 0 });
    setRotation(0);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setDragging(true);
    setStartPos({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    const newX = e.clientX - startPos.x;
    const newY = e.clientY - startPos.y;
    setPosition(constrainPosition(newX, newY));
  };

  const handleMouseUp = () => setDragging(false);

  const handleDoubleClick = () => {
    if (scale === 1) {
      handleZoomIn();
    } else {
      handleReset();
    }
  };

  const constrainPosition = (x: number, y: number) => {
    if (!imgRef.current || !containerRef.current || scale <= 1) return { x, y };

    const img = imgRef.current;
    const container = containerRef.current;
    const scaledWidth = img.naturalWidth * scale;
    const scaledHeight = img.naturalHeight * scale;

    const maxX = Math.max(0, (scaledWidth - container.clientWidth) / 2);
    const maxY = Math.max(0, (scaledHeight - container.clientHeight) / 2);

    return {
      x: Math.max(Math.min(x, maxX), -maxX),
      y: Math.max(Math.min(y, maxY), -maxY),
    };
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.warn("Fullscreen error:", error);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        "imagePreviewerPrefs",
        JSON.stringify({ scale, position, rotation })
      );
    } catch (error) {
      console.warn("Could not save preferences:", error);
    }
  }, [scale, position, rotation]);

  if (!previewImage) {
    return (
      <div
        className="mt-3 border rounded-md bg-black/5 flex items-center justify-center"
        style={{ height: CONTAINER_HEIGHT, width: "100%" }}
        role="img"
        aria-label="No image selected"
      >
        <p className="text-gray-400 text-sm">No image to preview</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`border rounded-md bg-black/5 overflow-hidden relative select-none ${
        isFullscreen ? "!fixed !inset-0 !z-[9999] !bg-black !mt-0" : "mt-3"
      }`}
      style={{
        height: isFullscreen ? "100vh" : CONTAINER_HEIGHT,
        width: "100%",
      }}
      role="img"
      aria-label="Image preview with zoom and pan controls"
    >
      <div
        className="absolute top-2 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-sm text-white rounded-lg shadow-lg z-10 flex items-center gap-1 px-2 py-1.5"
        role="toolbar"
        aria-label="Image controls"
      >
        <button
          onClick={handleZoomOut}
          disabled={scale <= MIN_ZOOM}
          className="p-2 hover:bg-white/20 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Zoom out"
        >
          <ZoomOut size={18} />
        </button>
        <div className="flex items-center gap-2 px-3">
          <input
            type="range"
            min={MIN_ZOOM * 100}
            max={MAX_ZOOM * 100}
            value={scale * 100}
            onChange={(e) => setScale(Number(e.target.value) / 100)}
            className="w-24 h-1 accent-white cursor-pointer"
            aria-label="Zoom level"
          />
          <span className="text-xs font-mono w-12 text-center">
            {Math.round(scale * 100)}%
          </span>
        </div>
        <button
          onClick={handleZoomIn}
          disabled={scale >= MAX_ZOOM}
          className="p-2 hover:bg-white/20 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Zoom in"
        >
          <ZoomIn size={18} />
        </button>
        <div className="w-px h-6 bg-white/20 mx-1" role="separator" />

        <button
          onClick={handleFitToScreen}
          className="p-2 hover:bg-white/20 rounded transition-colors"
          aria-label="Fit to screen"
        >
          <TbArrowAutofitContent size={18} />
        </button>

        <button
          onClick={handleRotate}
          className="p-2 hover:bg-white/20 rounded transition-colors"
          aria-label="Rotate 90 degrees"
        >
          <RotateCw size={18} />
        </button>

        <button
          onClick={handleReset}
          className="p-2 hover:bg-white/20 rounded transition-colors"
          aria-label="Reset view"
        >
          <Move size={18} />
        </button>

        {showFullscreenToggle && (
          <>
            <div className="w-px h-6 bg-white/20 mx-1" role="separator" />
            <button
              onClick={toggleFullscreen}
              className="p-2 hover:bg-white/20 rounded transition-colors"
              aria-label="Toggle fullscreen"
            >
              {isFullscreen ? <X size={18} /> : <Maximize2 size={18} />}
            </button>
          </>
        )}
      </div>

      {/* Image container */}
      <div
        className="h-full w-full relative overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        style={{
          cursor: scale > 1 ? (dragging ? "grabbing" : "grab") : "default",
          touchAction: "none",
        }}
      >
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-gray-600"
              role="status"
            >
              <span className="sr-only">Loading image...</span>
            </div>
          </div>
        )}

        <img
          ref={imgRef}
          src={previewImage}
          alt="Preview"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(false)}
          className={`absolute top-1/2 left-1/2 rounded-md ${
            dragging ? "" : "transition-transform duration-200 ease-out"
          } ${!imageLoaded ? "opacity-0" : "opacity-100"}`}
          style={{
            transform: `translate(-50%, -50%) scale(${scale}) translate(${
              position.x / scale
            }px, ${position.y / scale}px) rotate(${rotation}deg)`,
            transformOrigin: "center center",
            maxWidth: "none",
            maxHeight: "none",
          }}
          draggable={false}
        />

        {scale > 1.5 && imageLoaded && (
          <div
            className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-sm rounded p-2"
            aria-hidden="true"
          >
            <div className="relative w-32 h-24 bg-white/10 rounded overflow-hidden">
              <img
                src={previewImage}
                alt=""
                className="w-full h-full object-contain opacity-50"
              />
              <div
                className="absolute border-2 border-blue-400 bg-blue-400/20"
                style={{
                  width: `${(100 / scale) * 1.2}%`,
                  height: `${(100 / scale) * 1.2}%`,
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImagePreviewer;
