import { guides } from './guides';
import { modelEditorial } from './editorial';
import { newTrackEditorial, workflowEditorial } from './workflow-guides';
import { trackEditorial } from './track-guides';

export const releaseDate = '2026-12-09';
export const publicPaths = [
  '/',
  ...Object.keys({ ...trackEditorial, ...newTrackEditorial, ...workflowEditorial }).map(id => `/${id}/`),
  ...Object.keys(modelEditorial).map(id => `/${id}/`),
  '/mcp/', '/skill/', '/guides/',
  ...Object.keys(guides).map(id => `/guides/${id}/`),
  '/about/', '/privacy/', '/terms/',
];
