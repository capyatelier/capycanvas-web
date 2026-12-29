import type { APIRoute, GetStaticPaths } from 'astro';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { tourImages } from '../../../data/docs-tour.mjs';

export const getStaticPaths: GetStaticPaths = () => tourImages.map(image => ({ params: { image } }));

export const GET: APIRoute = async ({ params }) => {
  const card = await sharp(resolve(import.meta.env.ASSETS, `landing/${params.image}.webp`)).resize({ width: 576 }).webp({ quality: 80, effort: 6 }).toBuffer();
  return new Response(new Uint8Array(card), { headers: { 'Content-Type': 'image/webp' } });
};
