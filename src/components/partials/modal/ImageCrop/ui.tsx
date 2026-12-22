"use client";

import React, { useState, useRef } from "react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import {
  ReactCrop,
  type Crop,
  centerCrop,
  convertToPixelCrop,
  makeAspectCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  uid: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (url: string) => void;
  /** 切り抜く形。既定はアイコン（正方形・円で表示） */
  kind?: "avatar" | "header";
}

const CROP_KIND = {
  avatar: { aspect: 1, width: 256, height: 256, file: "profile.jpg" },
  header: { aspect: 4, width: 1600, height: 400, file: "header.jpg" },
} as const;

const ImageUploadModal = ({
  uid,
  isOpen,
  onClose,
  onSuccess,
  kind = "avatar",
}: Props) => {
  const spec = CROP_KIND[kind];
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
      makeAspectCrop({ unit: "%", width: 90 }, spec.aspect, width, height),
      width,
      height,
    );
    // 保存時は px として描画するため、% の初期値は px に換算して持つ
    setCrop(convertToPixelCrop(initialCrop, width, height));
  };

  const handleUpload = async () => {
    if (!imgRef.current || !crop || !uid) return;

    setIsUploading(true);
    try {
      const canvas = document.createElement("canvas");
      const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
      const scaleY = imgRef.current.naturalHeight / imgRef.current.height;

      canvas.width = spec.width;
      canvas.height = spec.height;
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
          spec.width,
          spec.height,
        );
      }

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.85),
      );
      if (!blob) throw new Error("Canvas error");

      const storageRef = ref(storage, `users/${uid}/${spec.file}`);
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
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={(open) => !open && handleClose()}
      title={t("imageCrop.title")}
      footer={
        <>
          {imgSrc && !isUploading && (
            <Box asChild h={9}>
              <Button variant="secondary" onClick={clearSelection}>
                {t("imageCrop.reselect")}
              </Button>
            </Box>
          )}
          <Box asChild h={9} tone="muted">
            <Button
              variant="ghost"
              onClick={handleClose}
              disabled={isUploading}
            >
              {t("common.cancel")}
            </Button>
          </Box>
          {imgSrc && (
            <Box asChild h={9} minW={20}>
              <Button onClick={handleUpload} disabled={isUploading}>
                {isUploading ? <LoadingSpinner size="sm" /> : t("common.save")}
              </Button>
            </Box>
          )}
        </>
      }
    >
      <Flex direction="col" align="center" justify="center" gap={4} padY="lg">
        {!imgSrc ? (
          <>
            <Surface
              as="button"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              w="full"
              cursor="pointer"
              direction="col"
              align="center"
              justify="center"
              gap={3}
              pad="3xl"
              variant="dashed"
              interactive
              display="flex"
            >
              <Box as={Upload} h={8} w={8} tone="muted" />
              <Text textStyle="heading" tone="muted">
                {t("imageCrop.clickToSelect")}
              </Text>
            </Surface>
            <Box asChild display="hidden">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onSelectFile}
              />
            </Box>
          </>
        ) : (
          <Surface
            variant="sunken"
            position="relative"
            maxH={100}
            w="full"
            overflow="hidden"
          >
            {/* ReactCrop は data 属性を DOM に出さないので、包む要素でドロワーのスワイプを止める */}
            <Box data-vaul-no-drag>
              <Box asChild mx="auto">
                <ReactCrop
                  crop={crop}
                  onChange={(c) => setCrop(c)}
                  aspect={spec.aspect}
                  circularCrop={kind === "avatar"}
                >
                  <Box asChild maxH={100} objectFit="contain">
                    {/* eslint-disable-next-line @next/next/no-img-element -- react-image-cropがネイティブimg要素へのrefとnaturalWidth/Heightを直接必要とするためnext/imageは使えない */}
                    <img
                      ref={imgRef}
                      alt="Crop preview"
                      src={imgSrc}
                      onLoad={onImageLoad}
                    />
                  </Box>
                </ReactCrop>
              </Box>
            </Box>
          </Surface>
        )}
      </Flex>
    </ResponsiveSheet>
  );
};

export default ImageUploadModal;
