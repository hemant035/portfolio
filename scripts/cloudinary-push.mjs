import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import { pullFromCloudinary } from './cloudinary-pull.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const ROOT_PREFIX = 'hemant-portfolio';
const MAX_IMAGE_BYTES = 9_500_000; // Keep safely below Cloudinary 10MB free-tier image limit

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

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function prepareImageForUpload(filePath, tempDir) {
  const stats = fs.statSync(filePath);
  if (stats.size <= MAX_IMAGE_BYTES) {
    return { uploadPath: filePath, optimized: false };
  }

  const outFile = path.join(tempDir, `${slugify(path.basename(filePath))}.jpg`);
  execFileSync('sips', [
    '-s',
    'format',
    'jpeg',
    '-s',
    'formatOptions',
    '88',
    '-Z',
    '3200',
    filePath,
    '--out',
    outFile,
  ]);
  return { uploadPath: outFile, optimized: true };
}

function collectUploadJobs(sourceDir) {
  const jobs = [];

  // 1. Profile portrait from project public/assets/img/profile.png
  const profilePath = path.join(PROJECT_ROOT, 'public', 'assets', 'img', 'profile.png');
  if (fs.existsSync(profilePath)) {
    jobs.push({
      filePath: profilePath,
      publicId: `${ROOT_PREFIX}/profile/hemant-profile`,
      resourceType: 'image',
      tags: ['profile'],
    });
  }

  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Work source directory not found: ${sourceDir}`);
  }

  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  const imageExts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(sourceDir, entry.name);

    if (entry.isFile() && path.extname(entry.name).toLowerCase() === '.pdf') {
      jobs.push({
        filePath: fullPath,
        publicId: `${ROOT_PREFIX}/documents/${slugify(entry.name)}.pdf`,
        resourceType: 'raw',
        tags: ['document', 'case-study'],
      });
      continue;
    }

    if (!entry.isDirectory()) continue;

    const normalizedFolder = entry.name.trim().toLowerCase();
    let targetFolder = 'other';
    let folderTag = 'other';
    let isCaseStudy = false;

    if (normalizedFolder === 'individual') {
      targetFolder = 'case-study';
      folderTag = 'case-study';
      isCaseStudy = true;
    } else if (normalizedFolder === 'printable individual') {
      targetFolder = 'print-collateral';
      folderTag = 'print-collateral';
    } else if (normalizedFolder.includes('freelanc')) {
      targetFolder = 'freelancing';
      folderTag = 'freelancing';
    }

    const files = fs
      .readdirSync(fullPath, { withFileTypes: true })
      .filter((f) => f.isFile() && !f.name.startsWith('.'))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    for (const file of files) {
      const ext = path.extname(file.name).toLowerCase();
      if (!imageExts.has(ext)) continue;

      const baseSlug = slugify(file.name);
      const idName =
        isCaseStudy && /^\d+$/.test(baseSlug)
          ? `slide-${baseSlug.padStart(2, '0')}`
          : baseSlug;

      jobs.push({
        filePath: path.join(fullPath, file.name),
        publicId: `${ROOT_PREFIX}/${targetFolder}/${idName}`,
        resourceType: 'image',
        tags: [folderTag],
      });
    }
  }

  return jobs;
}

async function runWithConcurrency(items, limit, worker) {
  const results = [];
  let index = 0;

  async function next() {
    while (index < items.length) {
      const currentIndex = index++;
      results[currentIndex] = await worker(items[currentIndex], currentIndex);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => next()));
  return results;
}

async function main() {
  loadEnvIfNeeded();

  if (!process.env.CLOUDINARY_URL) {
    throw new Error('Missing CLOUDINARY_URL. Add it to .env before running cloudinary:push.');
  }

  cloudinary.config(true);

  const overwrite = process.argv.includes('--overwrite');
  const dirArg = process.argv.find((arg) => arg.startsWith('--dir='));
  const sourceDir = dirArg?.slice('--dir='.length) || process.env.WORK_SOURCE_DIR;

  if (!sourceDir) {
    throw new Error(
      'Missing work source directory. Set WORK_SOURCE_DIR in .env or pass --dir=/path/to/folder.'
    );
  }

  console.log(`Scanning work assets from: ${sourceDir}`);
  const jobs = collectUploadJobs(sourceDir);
  console.log(`Found ${jobs.length} files to sync to Cloudinary (overwrite=${overwrite})`);

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hemant-cloudinary-'));
  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  try {
    await runWithConcurrency(jobs, 5, async (job, idx) => {
      try {
        let uploadPath = job.filePath;
        let optimized = false;

        if (job.resourceType === 'image') {
          const prepared = prepareImageForUpload(job.filePath, tempDir);
          uploadPath = prepared.uploadPath;
          optimized = prepared.optimized;
        }

        const res = await cloudinary.uploader.upload(uploadPath, {
          public_id: job.publicId,
          resource_type: job.resourceType,
          overwrite,
          unique_filename: false,
          use_filename: false,
          tags: job.tags,
        });

        if (res.existing) {
          skipped++;
          console.log(`[${idx + 1}/${jobs.length}] Skipped (exists): ${job.publicId}`);
        } else {
          uploaded++;
          console.log(
            `[${idx + 1}/${jobs.length}] Uploaded${optimized ? ' (compressed)' : ''}: ${job.publicId}`
          );
        }
      } catch (err) {
        failed++;
        console.error(
          `[${idx + 1}/${jobs.length}] Failed ${job.publicId}:`,
          err.message || err
        );
      }
    });
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  console.log(`Push complete -> uploaded: ${uploaded}, skipped: ${skipped}, failed: ${failed}`);

  if (failed > 0) {
    process.exitCode = 1;
  }

  await pullFromCloudinary();
}

main().catch((error) => {
  console.error('Cloudinary push failed:', error.message || error);
  process.exit(1);
});
