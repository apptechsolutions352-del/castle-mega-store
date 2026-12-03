import { staffOrAdmin, json } from '../../_lib/auth.js';

export async function onRequestPost(ctx) {
  const auth = await staffOrAdmin(ctx);
  if (auth instanceof Response) return auth;
  if (!ctx.env.PRODUCT_IMAGES) return json({ error: 'Product image storage is not configured.' }, 503);

  try {
    const form = await ctx.request.formData();
    const file = form.get('image');
    if (!(file instanceof File)) return json({ error: 'Choose an image file.' }, 400);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return json({ error: 'Only JPG, PNG and WebP images are accepted.' }, 400);
    if (file.size > 8 * 1024 * 1024) return json({ error: 'Image must be smaller than 8 MB.' }, 400);

    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const key = `products/${crypto.randomUUID()}.${extension}`;
    await ctx.env.PRODUCT_IMAGES.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
    return json({ image_url: `/api/images/${key.split('/').pop()}`, key }, 201);
  } catch (error) {
    console.error(error);
    return json({ error: 'Could not upload the image.' }, 500);
  }
}
