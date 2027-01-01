"use client";

import React, { useState, useRef, useEffect } from "react";
import { X, Check, ZoomIn, ZoomOut, RotateCw } from "lucide-react";

interface PhotoEditorModalProps {
  imageSrc: string;
  isAvatar?: boolean;
  appLang?: "ar" | "en";
  onCancel: () => void;
  onConfirm: (processedDataUrl: string) => void;
}

const FILTERS = [
  { id: "none", labelAr: "طبيعي", labelEn: "Natural", css: "none" },
  { id: "vivid", labelAr: "حيوي", labelEn: "Vivid", css: "contrast(1.15) saturate(1.25)" },
  { id: "warm", labelAr: "دافئ", labelEn: "Warm", css: "sepia(0.22) saturate(1.2) brightness(1.04)" },
  { id: "cinema", labelAr: "سينمائي", labelEn: "Cinema", css: "contrast(1.25) brightness(0.95) saturate(0.85)" },
  { id: "bw", labelAr: "أبيض وأسود", labelEn: "B&W", css: "grayscale(1) contrast(1.2)" },
];

export function PhotoEditorModal({
  imageSrc,
  isAvatar = false,
  appLang = "ar",
  onCancel,
  onConfirm,
}: PhotoEditorModalProps) {
  const isAr = appLang === "ar";
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState("none");
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;
    img.onload = () => {
      imgRef.current = img;
    };
  }, [imageSrc]);

  const handleApply = () => {
    const img = imgRef.current;
    if (!img) {
      onConfirm(imageSrc);
      return;
    }

    const canvas = document.createElement("canvas");
    const targetSize = isAvatar ? 420 : 820;
    const aspect = isAvatar ? 1 : img.height / img.width;
    canvas.width = targetSize;
    canvas.height = Math.round(targetSize * aspect);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onConfirm(imageSrc);
      return;
    }

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.filter = selectedFilter;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(zoom, zoom);

    const drawW = canvas.width;
    const drawH = isAvatar ? (img.height / img.width) * canvas.width : canvas.height;
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // ضغط الصورة بصيغة JPEG عالية الجودة حتى تبقى خفيفة ولا تنكسر أبداً في قاعدة البيانات أو بين الحسابات
    const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.78);
    onConfirm(compressedDataUrl);
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="fixed inset-0 z-50 bg-black text-white flex flex-col justify-between p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <button onClick={onCancel} className="p-2.5 rounded-full bg-white/10">
          <X strokeWidth={1.8} className="w-5 h-5" />
        </button>
        <span className="text-sm font-bold">
          {isAr ? "تعديل وقص الصورة" : "Crop & Filter Photo"}
        </span>
        <button onClick={handleApply} className="px-5 py-2 rounded-full bg-[#0070F3] text-white text-xs font-bold flex items-center gap-1.5">
          <Check strokeWidth={2} className="w-4 h-4" />
          <span>{isAr ? "اعتماد" : "Apply"}</span>
        </button>
      </div>

      {/* منطقة معاينة القص والتكبير والفلتر */}
      <div className="my-auto flex items-center justify-center overflow-hidden p-4">
        <div
          className={`overflow-hidden border-2 border-[#0070F3] bg-zinc-900 flex items-center justify-center ${
            isAvatar ? "w-64 h-64 rounded-full" : "w-full max-h-[52vh] rounded-3xl"
          }`}
        >
          <img
            src={imageSrc}
            alt="edit"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              filter: selectedFilter,
            }}
            className="w-full h-full object-cover transition-transform duration-150"
          />
        </div>
      </div>

      {/* أدوات القص والتكبير والفلاتر */}
      <div className="space-y-4 pb-3">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
            className="p-2.5 rounded-full bg-white/10"
          >
            <ZoomOut strokeWidth={1.6} className="w-4 h-4" />
          </button>
          <input
            type="range"
            min="1"
            max="2.5"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-40 accent-[#0070F3]"
          />
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.15).toFixed(2)))}
            className="p-2.5 rounded-full bg-white/10"
          >
            <ZoomIn strokeWidth={1.6} className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="p-2.5 rounded-full bg-white/10"
          >
            <RotateCw strokeWidth={1.6} className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFilter(f.css)}
              className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${
                selectedFilter === f.css ? "bg-[#0070F3] text-white" : "bg-white/10 text-zinc-300"
              }`}
            >
              {isAr ? f.labelAr : f.labelEn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
