import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { loadEnv, resolvePostFolder, savePostMeta, colors } from './utils.js';

const RESTLI_PROTOCOL_VERSION = '2.0.0';
const VALID_IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
const MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp'
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Returns a supported YYYYMM LinkedIn-Version header (defaults to the prior UTC month
 * so newly started months never hit unreleased version numbers).
 */
export function getLinkedInApiVersion(overrideVersion, now = new Date()) {
  if (overrideVersion && /^\d{6}$/.test(overrideVersion.trim())) {
    return overrideVersion.trim();
  }
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${year}${month}`;
}

function buildRestHeaders(accessToken, apiVersion, extra = {}) {
  return {
    Authorization: `Bearer ${accessToken}`,
    'X-Restli-Protocol-Version': RESTLI_PROTOCOL_VERSION,
    'Linkedin-Version': apiVersion,
    ...extra
  };
}

function escapePlainSegment(segment) {
  const hashtagPattern = /((?:^|(?<=\s))#[A-Za-z0-9_]*[A-Za-z][A-Za-z0-9_]*(?=$|[\s.,!?;]))/g;
  return segment
    .split(hashtagPattern)
    .map((part, idx) => (idx % 2 === 1 ? part : part.replace(/[\\|{}@[\]()<>#*_~]/g, '\\$&')))
    .join('');
}

/**
 * Escapes LinkedIn Little Text Format reserved characters for /rest/posts commentary
 * while preserving URLs and standalone #hashtags.
 */
export function escapeLittleText(text) {
  const urlPattern = /(https?:\/\/[^\s()<>[\]{}]+)/g;
  return text
    .split(urlPattern)
    .map((part, idx) => (idx % 2 === 1 ? part : escapePlainSegment(part)))
    .join('');
}

function buildAltText(filename) {
  const base = path.basename(filename, path.extname(filename));
  return base.replace(/[-_]+/g, ' ').trim().slice(0, 120) || filename;
}

async function waitForImageAvailable(accessToken, imageUrn, filename, apiVersion) {
  const statusUrl = `https://api.linkedin.com/rest/images/${encodeURIComponent(imageUrn)}`;
  const maxAttempts = 15;
  let lastStatus = 'UNKNOWN';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await fetch(statusUrl, {
      headers: buildRestHeaders(accessToken, apiVersion)
    });

    if (res.status === 403) {
      console.log(`${colors.yellow}[!] Cannot poll image status (HTTP 403); waiting 3s before publishing...${colors.reset}`);
      await sleep(3000);
      return;
    }

    if (res.ok) {
      const data = await res.json();
      lastStatus = data.status || 'UNKNOWN';
      if (lastStatus === 'AVAILABLE') {
        console.log(`${colors.green}[✓] Image ready (URN: ${imageUrn}, status: AVAILABLE)${colors.reset}`);
        return;
      }
      if (lastStatus === 'PROCESSING_FAILED') {
        throw new Error(`LinkedIn image processing failed for ${filename} (${imageUrn})`);
      }
    } else if (res.status < 500) {
      const txt = await res.text();
      throw new Error(`Image status check failed (${res.status}): ${txt}`);
    }

    if (attempt < maxAttempts) {
      await sleep(2000);
    }
  }

  throw new Error(`Timed out waiting for image ${filename} (${imageUrn}) to become AVAILABLE (last status: ${lastStatus})`);
}

async function uploadImage(accessToken, personUrn, imagePath, apiVersion) {
  const filename = path.basename(imagePath);
  const ext = path.extname(imagePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  console.log(`${colors.cyan}[*] Uploading image: ${filename}...${colors.reset}`);

  const initUrl = 'https://api.linkedin.com/rest/images?action=initializeUpload';
  const initPayload = {
    initializeUploadRequest: {
      owner: personUrn
    }
  };

  const initRes = await fetch(initUrl, {
    method: 'POST',
    headers: buildRestHeaders(accessToken, apiVersion, {
      'Content-Type': 'application/json'
    }),
    body: JSON.stringify(initPayload)
  });

  if (!initRes.ok) {
    const txt = await initRes.text();
    throw new Error(`Image upload initialization failed (${initRes.status}): ${txt}`);
  }

  const initData = await initRes.json();
  const uploadUrl = initData?.value?.uploadUrl;
  const imageUrn = initData?.value?.image;
  if (!uploadUrl || !imageUrn) {
    throw new Error(`Unexpected initializeUpload response: ${JSON.stringify(initData)}`);
  }

  const fileBuffer = await fs.readFile(imagePath);
  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': contentType
    },
    body: fileBuffer
  });

  if (!uploadRes.ok) {
    const txt = await uploadRes.text();
    throw new Error(`Image binary upload failed (${uploadRes.status}): ${txt}`);
  }

  await waitForImageAvailable(accessToken, imageUrn, filename, apiVersion);
  return {
    urn: imageUrn,
    altText: buildAltText(filename)
  };
}

async function verifyPostVisibility(postId) {
  const postUrl = `https://www.linkedin.com/feed/update/${postId}/`;
  const maxAttempts = 4;
  let lastStatus = null;
  let lastLocation = null;

  await sleep(2000);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(postUrl, { redirect: 'manual' });
      lastStatus = res.status;
      lastLocation = res.headers.get('location');
      if (res.status === 200) {
        return { visible: true, status: 200, url: postUrl };
      }
    } catch (err) {
      if (attempt === maxAttempts) {
        return { visible: null, status: lastStatus, location: lastLocation, url: postUrl, error: err.message };
      }
    }

    if (attempt < maxAttempts) {
      await sleep(3000);
    }
  }

  return { visible: false, status: lastStatus, location: lastLocation, url: postUrl };
}

export function buildPostPayload(personUrn, postContent, uploadedImages) {
  const payload = {
    author: personUrn,
    commentary: escapeLittleText(postContent),
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: []
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false
  };

  if (uploadedImages.length === 1) {
    payload.content = {
      media: {
        id: uploadedImages[0].urn,
        altText: uploadedImages[0].altText
      }
    };
  } else if (uploadedImages.length > 1) {
    payload.content = {
      multiImage: {
        images: uploadedImages.map(img => ({
          id: img.urn,
          altText: img.altText
        }))
      }
    };
  }

  return payload;
}

export async function publishPost(folderName) {
  const env = loadEnv();
  const accessToken = env.LINKEDIN_ACCESS_TOKEN;
  const personUrn = env.LINKEDIN_PERSON_URN;
  const apiVersion = getLinkedInApiVersion(env.LINKEDIN_API_VERSION);

  if (!accessToken || !personUrn) {
    console.log(`\n${colors.red}[Error] You are not authenticated yet.${colors.reset}`);
    console.log(`Please run: ${colors.green}node src/cli.js auth${colors.reset} to connect your LinkedIn account.\n`);
    return false;
  }

  const postFolder = resolvePostFolder(folderName);
  const postFile = path.join(postFolder, 'post.md');
  const readmeFile = path.join(postFolder, 'README.md');
  const imagesDir = path.join(postFolder, 'images');

  if (!fsSync.existsSync(postFile)) {
    console.log(`\n${colors.red}[Error] post.md not found in ${postFolder}${colors.reset}\n`);
    return false;
  }

  const postContent = (await fs.readFile(postFile, 'utf-8')).trim();
  if (!postContent) {
    console.log(`\n${colors.red}[Error] post.md is empty!${colors.reset}\n`);
    return false;
  }

  const uploadedImages = [];
  if (fsSync.existsSync(imagesDir)) {
    const files = (await fs.readdir(imagesDir)).sort();
    const imageFiles = files.filter(f => VALID_IMAGE_EXTENSIONS.includes(path.extname(f).toLowerCase()));

    for (const img of imageFiles) {
      const fullImgPath = path.join(imagesDir, img);
      uploadedImages.push(await uploadImage(accessToken, personUrn, fullImgPath, apiVersion));
    }
  }

  const postsUrl = 'https://api.linkedin.com/rest/posts';
  const payload = buildPostPayload(personUrn, postContent, uploadedImages);

  console.log(`\n${colors.cyan}[*] Publishing to LinkedIn (REST API v${apiVersion})...${colors.reset}`);

  const res = await fetch(postsUrl, {
    method: 'POST',
    headers: buildRestHeaders(accessToken, apiVersion, {
      'Content-Type': 'application/json'
    }),
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const err = await res.text();
    console.error(`\n${colors.red}[Error] LinkedIn API error (${res.status}):${colors.reset}\n${err}\n`);
    return false;
  }

  const restliId = res.headers.get('x-restli-id');
  const rawBody = await res.text();
  let bodyId = null;
  if (rawBody) {
    try {
      bodyId = JSON.parse(rawBody).id || null;
    } catch {
      // /rest/posts typically returns 201 Created with an empty body
    }
  }

  const postId = restliId || bodyId || 'N/A';
  const nowIso = new Date().toISOString();

  if (postId === 'N/A') {
    console.error(`\n${colors.red}[Error] LinkedIn accepted the request (${res.status}) but returned no post ID in x-restli-id or response body.${colors.reset}\n`);
    return false;
  }

  console.log(`${colors.cyan}[*] Verifying public visibility on LinkedIn...${colors.reset}`);
  const visibility = await verifyPostVisibility(postId);

  if (visibility.visible === false) {
    savePostMeta(folderName, {
      status: 'READY',
      publishedAt: null,
      postId: null,
      lastAttemptPostId: postId,
      lastAttemptAt: nowIso,
      updatedAt: nowIso
    });

    console.log(`\n${colors.red}====================================================${colors.reset}`);
    console.log(`${colors.red}${colors.bold} [!] POST NOT PUBLICLY VISIBLE ON LINKEDIN! ${colors.reset}`);
    console.log(` ${colors.bold}Returned ID:${colors.reset}  ${colors.yellow}${postId}${colors.reset}`);
    console.log(` ${colors.bold}Public Check:${colors.reset} HTTP ${visibility.status}${visibility.location ? ` -> ${visibility.location}` : ''}`);
    console.log(` ${colors.bold}Permalink:${colors.reset}    ${visibility.url}`);
    console.log(` ${colors.bold}Tracker:${colors.reset}      Kept as READY (not marked PUBLISHED)`);
    console.log(`${colors.red}====================================================${colors.reset}\n`);
    return false;
  }

  savePostMeta(folderName, {
    status: 'PUBLISHED',
    publishedAt: nowIso,
    postId: postId,
    lastAttemptPostId: undefined,
    lastAttemptAt: undefined,
    updatedAt: nowIso
  });

  if (fsSync.existsSync(readmeFile)) {
    try {
      let readme = await fs.readFile(readmeFile, 'utf-8');
      const statusNote = `> **Status:** 🚀 PUBLISHED on ${new Date(nowIso).toLocaleString()} (Post ID: \`${postId}\`)\n\n`;
      if (!readme.includes('🚀 PUBLISHED')) {
        readme = statusNote + readme;
        await fs.writeFile(readmeFile, readme, 'utf-8');
      }
    } catch {
      // ignore readme write error
    }
  }

  console.log(`\n${colors.green}====================================================${colors.reset}`);
  if (visibility.visible === true) {
    console.log(`${colors.green}${colors.bold} [✓] POST PUBLISHED & PUBLICLY VERIFIED! ${colors.reset}`);
  } else {
    console.log(`${colors.yellow}${colors.bold} [!] POST PUBLISHED (PUBLIC CHECK INCONCLUSIVE: ${visibility.error}) ${colors.reset}`);
  }
  console.log(` ${colors.bold}Post ID:${colors.reset}   ${colors.yellow}${postId}${colors.reset}`);
  console.log(` ${colors.bold}Permalink:${colors.reset} ${colors.cyan}${visibility.url}${colors.reset}`);
  console.log(` ${colors.bold}Status:${colors.reset}    ${colors.green}Saved as PUBLISHED in post tracker${colors.reset}`);
  console.log(`${colors.green}====================================================${colors.reset}\n`);

  return true;
}
