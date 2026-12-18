import { supabase, isSupabaseConfigured } from '../lib/supabase';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }
  return supabase;
}

/**
 * Extracts a Google Drive file ID from common share/view/thumbnail URLs.
 */
export function extractDriveFileId(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const url = rawUrl.trim();

  const filePathMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (filePathMatch?.[1]) return filePathMatch[1];

  const queryIdMatch = url.match(/drive\.google\.com\/.*[?&]id=([a-zA-Z0-9_-]+)/);
  if (queryIdMatch?.[1]) return queryIdMatch[1];

  const lh3Match = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match?.[1]) return lh3Match[1];

  return null;
}

/**
 * Converts Google Drive sharing URLs into a direct image URL suitable for <img> tags.
 */
export function normalizeImageUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  const driveId = extractDriveFileId(trimmed);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200`;
  }
  return trimmed;
}

export function formatLKR(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return 'Rs. 0';
  return `Rs. ${num.toLocaleString('en-LK')}`;
}

/**
 * Uploads one or more local image files to Google Drive via the Supabase Edge Function
 * `upload-to-drive` using FormData with field name `files`.
 * Returns an array of uploaded image URLs.
 */
export async function uploadImagesToDrive(files) {
  const client = requireSupabase();
  const fileList = Array.from(files || []).filter(Boolean);

  if (fileList.length === 0) {
    throw new Error('Please select at least one image file to upload.');
  }

  const formData = new FormData();
  fileList.forEach((file) => {
    formData.append('files', file);
  });

  const { data, error } = await client.functions.invoke('upload-to-drive', {
    body: formData,
  });

  if (error) {
    let detailedMessage = error.message || 'Failed to upload image(s) to Google Drive.';
    try {
      if (error.context && typeof error.context.json === 'function') {
        const errBody = await error.context.json();
        detailedMessage = errBody?.error || errBody?.message || detailedMessage;
      }
    } catch {
      // Ignore JSON parsing failure on error context
    }
    throw new Error(detailedMessage);
  }

  let parsed = data;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      parsed = null;
    }
  }

  const urls = Array.isArray(parsed?.urls)
    ? parsed.urls
    : Array.isArray(parsed?.data?.urls)
      ? parsed.data.urls
      : [];

  if (urls.length === 0) {
    throw new Error('Upload succeeded but the Edge Function did not return any URLs.');
  }

  return urls.filter(Boolean);
}

export async function fetchCategories() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('categories')
    .select('id, name, cover_image, created_at')
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message || 'Failed to load categories.');
  return data || [];
}

export async function createCategory({ name, cover_image }) {
  const client = requireSupabase();
  const trimmedName = (name || '').trim();
  if (!trimmedName) {
    throw new Error('Category name is required.');
  }
  const coverUrl = (cover_image || '').trim();
  if (!coverUrl) {
    throw new Error('Category cover image is required.');
  }

  const { data, error } = await client
    .from('categories')
    .insert([{ name: trimmedName, cover_image: coverUrl }])
    .select('id, name, cover_image, created_at')
    .single();

  if (error) throw new Error(error.message || 'Failed to create category.');
  return data;
}

export async function fetchItems() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('items')
    .select('id, name, category_id, price, details, images, created_at')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message || 'Failed to load items.');
  return (data || []).map((item) => ({
    ...item,
    images: Array.isArray(item.images) ? item.images.filter(Boolean) : [],
  }));
}

export async function createItem({ name, category_id, price, details, images }) {
  const client = requireSupabase();
  const cleanImages = (images || []).map((u) => (u || '').trim()).filter(Boolean);

  if (!name?.trim()) throw new Error('Item name is required.');
  if (!category_id) throw new Error('Please select or create a category.');
  if (cleanImages.length === 0) throw new Error('Please upload at least one image.');

  const { data, error } = await client
    .from('items')
    .insert([
      {
        name: name.trim(),
        category_id,
        price: Number(price) || 0,
        details: (details || '').trim(),
        images: cleanImages,
      },
    ])
    .select('id, name, category_id, price, details, images, created_at')
    .single();

  if (error) throw new Error(error.message || 'Failed to create item.');
  return data;
}

export async function updateItem(id, { name, category_id, price, details, images }) {
  const client = requireSupabase();
  const cleanImages = (images || []).map((u) => (u || '').trim()).filter(Boolean);

  if (!name?.trim()) throw new Error('Item name is required.');
  if (!category_id) throw new Error('Please select a category.');
  if (cleanImages.length === 0) throw new Error('Please keep or upload at least one image.');

  const { data, error } = await client
    .from('items')
    .update({
      name: name.trim(),
      category_id,
      price: Number(price) || 0,
      details: (details || '').trim(),
      images: cleanImages,
    })
    .eq('id', id)
    .select('id, name, category_id, price, details, images, created_at')
    .single();

  if (error) throw new Error(error.message || 'Failed to update item.');
  return data;
}

export async function deleteItemById(id) {
  const client = requireSupabase();
  const { error } = await client.from('items').delete().eq('id', id);
  if (error) throw new Error(error.message || 'Failed to delete item.');
}
