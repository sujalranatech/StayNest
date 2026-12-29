import React, { useRef, useState } from "react";
import { stayNestApi } from "../../lib/api";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
  previewHeight?: number;
}

function readAndResizeImage(file: File, maxWidth = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        reject(new Error("Empty file"));
        return;
      }
      const img = new Image();
      img.onload = () => {
        if (img.width <= maxWidth) {
          resolve(result);
          return;
        }
        const scale = maxWidth / img.width;
        const canvas = document.createElement("canvas");
        canvas.width = maxWidth;
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", 0.86));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function ImageUploadField({
  label,
  value,
  onChange,
  previewHeight = 110,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a PNG, JPEG, or WebP image under 5 MB.");
      e.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await readAndResizeImage(file);
      const uploaded = await stayNestApi.uploadImage(dataUrl);
      onChange(uploaded.url);
      setFileName(file.name);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Image upload failed. Please retry.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <label
        style={{
          fontSize: "0.76rem",
          fontWeight: 600,
          display: "block",
          marginBottom: 6,
          color: "var(--c-text-2)",
        }}
      >
        {label}
      </label>
      <div
        className="d-flex align-items-center gap-3"
        style={{
          padding: "10px",
          borderRadius: "10px",
          border: "1px solid var(--c-border)",
          background: "var(--c-bg)",
        }}
      >
        {value && (
          <div
            style={{
              width: `${Math.round(previewHeight * 1.35)}px`,
              height: `${previewHeight}px`,
              borderRadius: "8px",
              overflow: "hidden",
              background: "var(--c-bg-2)",
              flexShrink: 0,
              border: "1px solid var(--c-border)",
            }}
          >
            <img
              src={value}
              alt={label}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        )}

        <div className="d-flex flex-column gap-2" style={{ minWidth: 0 }}>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
          <button
            type="button"
            className="lobby-btn lobby-btn--primary"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? "Uploading…" : "Upload Image"}
          </button>
          <span
            style={{
              fontSize: "0.74rem",
              color: "var(--c-text-3)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: "190px",
            }}
          >
            {fileName
              ? fileName
              : !value
              ? "No image uploaded yet"
              : value.startsWith("data:")
              ? "Custom uploaded image"
              : "Current image active"}
          </span>
        </div>
      </div>
      {error && <p role="alert" style={{ color: "#b42318", fontSize: "0.8rem", marginTop: 8 }}>{error}</p>}
    </div>
  );
}
