import type { APIRoute, GetStaticPaths } from 'astro';
import { previews, renderPreview } from '../../components/og';

export const getStaticPaths = (() =>
  previews.map((preview) => ({
    params: { id: preview.id },
    props: { preview },
  }))) satisfies GetStaticPaths;

type Props = { preview: (typeof previews)[number] };

export const GET: APIRoute<Props> = async ({ props }) =>
  new Response(await renderPreview(props.preview), {
    headers: { 'Content-Type': 'image/png' },
  });
