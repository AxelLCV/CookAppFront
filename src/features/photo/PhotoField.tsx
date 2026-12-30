import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { CropSheet } from './CropSheet';
import { uploadPhoto } from './upload';
import './PhotoField.css';

type PhotoFieldProps = {
  label: string;
  onChange: (url: string) => void;
  /** What to press: the current photo, or an empty circle. */
  children: ReactNode;
};

/** Takes or picks a photo, lets the user frame it in a circle, and sends it. */
export function PhotoField({ label, onChange, children }: PhotoFieldProps) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<string | null>(null);
  const upload = useMutation({
    mutationFn: uploadPhoto,
    onSuccess: (url) => {
      setPicked(null);
      onChange(url);
    },
  });

  const pick = async () => {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        resultType: CameraResultType.Uri,
        source: CameraSource.Prompt,
        // In a browser: the usual file window.
        webUseInput: true,
        promptLabelHeader: label,
        promptLabelPhoto: t('photo.gallery'),
        promptLabelPicture: t('photo.camera'),
        promptLabelCancel: t('cancel'),
      });
      upload.reset();
      if (photo.webPath) setPicked(photo.webPath);
    } catch {
      // Closed without choosing, or access refused: nothing changes.
    }
  };

  return (
    <>
      <button type="button" className="photo-field" aria-label={label} onClick={pick}>
        {children}
      </button>
      {picked && (
        <CropSheet imageUrl={picked} busy={upload.isPending} error={upload.error} onCancel={() => setPicked(null)} onConfirm={upload.mutate} />
      )}
    </>
  );
}
