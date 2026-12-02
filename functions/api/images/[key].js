export async function onRequestGet(ctx) {
  if (!ctx.env.PRODUCT_IMAGES) return new Response('Image storage is not configured.', { status: 503 });
  const key = `products/${ctx.params.key}`;
  const object = await ctx.env.PRODUCT_IMAGES.get(key);
  if (!object) return new Response('Image not found.', { status: 404 });
  return new Response(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType || 'application/octet-stream',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
