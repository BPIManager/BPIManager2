"use client";

import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  ReactCrop,
  type Crop,
  centerCrop,
  makeAspectCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface Props {
  uid: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (url: string) => void;
}

const ImageUploadModal = ({ uid, isOpen, onClose, onSuccess }: Props) => {
  const { t } = useTranslation();
  const [imgSrc, setImgSrc] = useState("");
  const [crop, setCrop] = useState<Crop>();
  const [isUploading, setIsUploading] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const clearSelection = () => {
    setImgSrc("");
    setCrop(undefined);
  };

  const handleClose = () => {
    if (isUploading) return;
    clearSelection();
    onClose();
  };

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener("load", () =>
        setImgSrc(reader.result?.toString() || ""),
      );
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop({ unit: "%", width: 90 }, 1, width, height),
      width,
      height,
    );
    setCrop(initialCrop);
  };

  const handleUpload = async () => {
    if (!imgRef.current || !crop || !uid) return;

    setIsUploading(true);
    try {
      const canvas = document.createElement("canvas");
      const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
      const scaleY = imgRef.current.naturalHeight / imgRef.current.height;

      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(
          imgRef.current,
          crop.x * scaleX,
          crop.y * scaleY,
          crop.width * scaleX,
          crop.height * scaleY,
          0,
          0,
          256,
          256,
        );
      }

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.85),
      );
      if (!blob) throw new Error("Canvas error");

      const storageRef = ref(storage, `users/${uid}/profile.jpg`);
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);

      onSuccess(downloadURL);
      handleClose();
      toast.success(t("imageCrop.uploaded"));
    } catch (error) {
      console.error(error);
      toast.error(t("imageCrop.uploadFailed"));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md border-bpim-border bg-bpim-bg p-4">
        <DialogHeader>
          <DialogTitle className="text-bpim-text">
            {t("imageCrop.title")}
          </DialogTitle>
        </DialogHeader>

        <Stack gap="xl" align="center" justify="center" paddingY="xl">
          {!imgSrc ? (
            <>
              <Button
                variant="unstyled"
                radius="control"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                cursor="pointer"
                borderWidth={2}
                borderStyle="dashed"
                borderColor="default"
                surface="subtle"
                transition="colors"
                hoverBackground="overlay-base"
                display="flex"
                direction="column"
                align="center"
                justify="center"
                gap="lg"
                padding="6xl"
                fullWidth
              >
                <Upload className="h-8 w-8 text-bpim-muted" />
                <Text variant="inherit" size="sm" weight="bold" color="muted">
                  {t("imageCrop.clickToSelect")}
                </Text>
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onSelectFile}
                className="hidden"
              />
            </>
          ) : (
            <div className="relative max-h-100 w-full overflow-hidden rounded-lg bg-bpim-bg/50 border border-bpim-border">
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                aspect={1}
                circularCrop
                className="mx-auto"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- react-image-cropがネイティブimg要素へのrefとnaturalWidth/Heightを直接必要とするためnext/imageは使えない */}
                <img
                  ref={imgRef}
                  alt="Crop preview"
                  src={imgSrc}
                  onLoad={onImageLoad}
                  className="max-h-100 object-contain"
                />
              </ReactCrop>
            </div>
          )}
        </Stack>

        <DialogFooter className="flex flex-row justify-end gap-2 sm:gap-2">
          {imgSrc && !isUploading && (
            <Button variant="secondary" onClick={clearSelection} size="lg">
              {t("imageCrop.reselect")}
            </Button>
          )}
          <Button
            variant="ghost"
            onClick={handleClose}
            disabled={isUploading}
            foreground="muted"
            size="lg"
          >
            {t("common.cancel")}
          </Button>
          {imgSrc && (
            <Button
              variant="primary"
              size="lg"
              onClick={handleUpload}
              disabled={isUploading}
              minWidth="20"
            >
              {isUploading ? <LoadingSpinner size="sm" /> : t("common.save")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImageUploadModal;
