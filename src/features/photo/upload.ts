import { api } from '@/config/client';

/** Gives back the address of the picture. */
export async function uploadPhoto(photo: Blob): Promise<string> {
  const form = new FormData();
  form.append('images', new File([photo], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' }));
  return (await api.upload<{ result: string[] }>('/uploads/images', form)).result[0]!;
}
