import { supabase, isSupabaseConfigured } from './supabase';

export async function uploadImagesToDrive(fileList) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env');
  }

  const files = Array.from(fileList || []);
  if (files.length === 0) {
    throw new Error('Please select at least one image.');
  }

  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }

  const { data, error } = await supabase.functions.invoke('upload-to-drive', {
    body: formData,
  });

  if (error) {
    throw new Error(error.message || 'Failed to upload image to Google Drive');
  }

  if (!Array.isArray(data?.urls) || data.urls.length === 0) {
    throw new Error('No Google Drive image URLs returned');
  }

  return data.urls;
}