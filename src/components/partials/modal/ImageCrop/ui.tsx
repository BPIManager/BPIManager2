"use client";

import React, { useState, useRef } from "react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
          <Box asChild h={9} color="bpim-muted">
            <Button
              variant="ghost"
              onClick={handleClose}
              disabled={isUploading}
            >
              {t("common.cancel")}
            </Button>
          </Box>
          {imgSrc && (
            <Box
              asChild
              h={9}
              minW={20}
              bg="bpim-primary"
              _hover={{ bg: "bpim-primary" }}
            >
              <Button onClick={handleUpload} disabled={isUploading}>
                {isUploading ? <LoadingSpinner size="sm" /> : t("common.save")}
              </Button>
            </Box>
          )}
        </>
      }
    >
      <Flex direction="col" align="center" justify="center" gap={4} py={4}>
        {!imgSrc ? (
          <>
            <Flex
              as="button"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              w="full"
              cursor="pointer"
              direction="col"
              align="center"
              justify="center"
              gap={3}
              rounded="xl"
              border={2}
              borderStyle="dashed"
              borderColor="bpim-border"
              bg="bpim-surface-2/60"
              p={12}
              transition="colors"
              _hover={{ bg: "bpim-overlay" }}
            >
              <Box as={Upload} h={8} w={8} color="bpim-muted" />
              <Text fontSize="sm" color="bpim-muted" fontWeight="bold">
                {t("imageCrop.clickToSelect")}
              </Text>
            </Flex>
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
          <Box
            position="relative"
            maxH={100}
            w="full"
            overflow="hidden"
            rounded="lg"
            bg="bpim-bg/50"
            border
            borderColor="bpim-border"
          >
            <Box asChild mx="auto">
              <ReactCrop
                data-vaul-no-drag
                crop={crop}
                onChange={(c) => setCrop(c)}
                aspect={1}
                circularCrop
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
        )}
      </Flex>
    </ResponsiveSheet>
  );
};

export default ImageUploadModal;
