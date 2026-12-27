import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(PROJECT_ROOT, 'src', 'data', 'cloudinaryManifest.json');
const ROOT_PREFIX = 'hemant-portfolio';

function loadEnvIfNeeded() {
  if (process.env.CLOUDINARY_URL) return;
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

async function fetchAllResources(resourceType) {
  const results = [];
  let nextCursor;

  do {
    const response = await cloudinary.api.resources({
      type: 'upload',
      resource_type: resourceType,
      prefix: `${ROOT_PREFIX}/`,
      max_results: 500,
      next_cursor: nextCursor,
      context: true,
      tags: true,
    });

    for (const item of response.resources || []) {
      results.push({
        publicId: item.public_id,
        assetFolder: item.asset_folder || path.posix.dirname(item.public_id),
        resourceType: item.resource_type,
        format: item.format || path.extname(item.public_id).replace('.', ''),
        width: item.width ?? null,
        height: item.height ?? null,
        bytes: item.bytes ?? null,
        secureUrl: item.secure_url,
        createdAt: item.created_at,
        displayName: item.display_name || path.posix.basename(item.public_id),
        tags: item.tags || [],
      });
    }

    nextCursor = response.next_cursor;
  } while (nextCursor);

  return results;
}

export async function pullFromCloudinary() {
  loadEnvIfNeeded();

  if (!process.env.CLOUDINARY_URL) {
    throw new Error('Missing CLOUDINARY_URL. Add it to .env before running cloudinary:pull.');
  }

  // Re-initialize SDK config after loading .env
  cloudinary.config(true);
  const config = cloudinary.config();

  const [images, rawFiles] = await Promise.all([
    fetchAllResources('image'),
    fetchAllResources('raw'),
  ]);

  const byCategory = {
    profile: [],
    caseStudy: [],
    printCollateral: [],
    freelancing: [],
    gautamEducation: [],
    documents: [],
    other: [],
  };

  for (const asset of [...images, ...rawFiles]) {
    const folder = asset.publicId.startsWith(`${ROOT_PREFIX}/`)
      ? asset.publicId.slice(`${ROOT_PREFIX}/`.length).split('/')[0]
      : 'other';

    if (folder === 'profile') byCategory.profile.push(asset);
    else if (folder === 'case-study') byCategory.caseStudy.push(asset);
    else if (folder === 'print-collateral') byCategory.printCollateral.push(asset);
    else if (folder === 'freelancing') byCategory.freelancing.push(asset);
    else if (folder === 'gautam-education') byCategory.gautamEducation.push(asset);
    else if (folder === 'documents') byCategory.documents.push(asset);
    else byCategory.other.push(asset);
  }

  // Natural sort each category by publicId
  const naturalSort = (a, b) =>
    a.publicId.localeCompare(b.publicId, undefined, { numeric: true, sensitivity: 'base' });

  for (const list of Object.values(byCategory)) {
    list.sort(naturalSort);
  }

  const manifest = {
    cloudName: config.cloud_name,
    rootFolder: ROOT_PREFIX,
    syncedAt: new Date().toISOString(),
    counts: {
      total: images.length + rawFiles.length,
      profile: byCategory.profile.length,
      caseStudy: byCategory.caseStudy.length,
      printCollateral: byCategory.printCollateral.length,
      freelancing: byCategory.freelancing.length,
      gautamEducation: byCategory.gautamEducation.length,
      documents: byCategory.documents.length,
      other: byCategory.other.length,
    },
    assets: byCategory,
  };

  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(
    `Pulled ${manifest.counts.total} assets from Cloudinary (${config.cloud_name}) -> src/data/cloudinaryManifest.json`
  );
  return manifest;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  pullFromCloudinary().catch((error) => {
    console.error('Cloudinary pull failed:', error.message || error);
    process.exit(1);
  });
}
