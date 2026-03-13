#!/usr/bin/env node
/* ============================================
   STNDRD — GENERATE-IMAGES.JS
   Generates all site images via kie.ai 4o API
   ============================================ */

import https from 'https';
import http  from 'http';
import fs    from 'fs';
import path  from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMAGES_DIR = path.join(__dirname, 'images');

if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true });

const API_KEY = process.env.KIE_API_KEY;
if (!API_KEY) { console.error('❌ KIE_API_KEY not set in .env'); process.exit(1); }

const GENERATE_URL = 'https://api.kie.ai/api/v1/gpt4o-image/generate';
const POLL_BASE    = 'https://api.kie.ai/api/v1/gpt4o-image/record-info';

// ===== IMAGE DEFINITIONS =====
const IMAGES = [
  {
    name: 'hero-bg',
    prompt: 'Dark dramatic professional gym interior, heavy iron barbells and weight plates stacked neatly, moody cinematic blue accent lighting piercing through fog, concrete walls with industrial aesthetic, empty gym floor with epoxy coating. Ultra-wide angle architectural shot, editorial fitness photography. No text, no people, no logos.',
    size: '3:2',
    isEnhance: true,
  },
  {
    name: 'athlete',
    prompt: 'Professional male bodybuilder with classic physique division aesthetics, competition-ready muscular definition, relaxed front pose, dramatic studio lighting with dark background and rim lighting highlighting muscle separation, confident expression. Editorial sports photography, medium shot from waist up. No text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'transform-1',
    prompt: 'Fitness transformation progress photo, athletic male showing significant body composition change, defined abs and chest, confident posture against plain dark background, natural gym lighting. Documentary fitness photography, front view. No text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'transform-2',
    prompt: 'Male fitness journey progress photo, muscular back development showing lat spread and rear deltoids, dark athletic wear against black background, professional lighting highlighting muscle detail. Fitness photography, rear view portrait. No text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'transform-3',
    prompt: 'Fitness body transformation photo, young athletic male showing weight loss and muscle gain, side profile showing defined waist and shoulders, gym background blurred. Documentary fitness photography. No text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'transform-4',
    prompt: 'Athletic male showing 6-pack abs and defined physique, hands on waist, dark background, studio lighting creating dramatic shadows on muscle definition. Fitness photography, front view. No text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'transform-5',
    prompt: 'Powerlifter physique transformation, stocky muscular male, thick back and traps, deadlift posture, heavy barbell plates in background, dark industrial gym. Action fitness photography. No text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'transform-6',
    prompt: 'Bodybuilding contest preparation transformation photo, lean muscular male physique in competition shape, stage lighting effect, dark background, exceptional muscle definition and conditioning. Professional fitness photography. No text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'program-olympia',
    prompt: 'Dark moody gym with olympic barbell loaded with heavy plates on a squat rack, dramatic blue light rays through gym fog, championship trophy silhouette in background, cinematic sports photography. No text, no logos, no people.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'program-road',
    prompt: 'Dramatic gym training photo, intense barbell deadlift setup with chalk dust floating in blue-tinted air, heavy plates loaded, rubber gym floor, minimalist dark aesthetic. Editorial fitness photography, no people, no text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'program-bro',
    prompt: 'Classic bodybuilding gym setup, dumbbell rack with gleaming iron weights, gym mirror reflection showing weight room, warm amber and dark contrast lighting, old school bodybuilding aesthetic. No people, no text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'program-arnold',
    prompt: 'Retro classic bodybuilding gym, vintage iron plates and dumbbells, wood paneling, warm golden gymnasium lighting, nostalgic 70s fitness aesthetic with modern quality. No people, no text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'program-ppl',
    prompt: 'Modern fitness gym pull rope and cable machine setup, sleek black equipment, blue accent LED lighting, clean minimalist gym design, performance training aesthetic. No people, no text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'program-elevate',
    prompt: 'High-energy CrossFit style gym, kettlebells and plyo boxes arranged on rubber floor, bright white overhead lighting, motivational training environment, dynamic sports space. No people, no text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'program-legacy-ppl',
    prompt: 'Premium weight room with polished dumbbells on an illuminated rack, dark luxury gym aesthetic, blue and silver lighting, high-end fitness facility equipment. No people, no text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'program-ondemand',
    prompt: 'Abstract fitness collage concept, multiple gym equipment elements overlapping, medicine balls, resistance bands, dumbbells, dark background with blue light accents, dynamic editorial layout. No people, no text, no logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'app-videos',
    prompt: 'Sleek fitness app smartphone UI mockup showing workout video tutorial screen, dark theme interface with blue accents, exercise demonstration frame on phone display, clean modern mobile app design, floating on dark background. Product photography, straight-on angle. No logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'app-nutrition',
    prompt: 'Fitness nutrition tracking smartphone app mockup, dark theme mobile interface showing macros dashboard with donut chart, calories count, protein carbs fat breakdown, clean modern UI design on phone floating against dark background. Product photography. No logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'app-leaderboard',
    prompt: 'Fitness app global leaderboard smartphone mockup, dark theme interface showing ranked user list with avatars and points, trophy icons, blue accent colors, gamification UI elements, phone on dark background. Product photography. No logos.',
    size: '2:3',
    isEnhance: true,
  },
  {
    name: 'app-community',
    prompt: 'Dark moody gym showing group of diverse athletes training together, powerful spotlights from above creating dramatic shadows, sense of community and shared purpose, cinematic wide shot. Editorial fitness photography. No text, no logos.',
    size: '3:2',
    isEnhance: true,
  },
  {
    name: 'cta-bg',
    prompt: 'Dramatic gym interior at golden hour, rays of light piercing through industrial skylights, heavy iron weights silhouetted, empty gym floor, cinematic atmosphere of determination and focus. Ultra-wide angle architectural photography. No text, no people, no logos.',
    size: '3:2',
    isEnhance: true,
  },
  {
    name: 'insta-1',
    prompt: 'Overhead flat lay of fitness equipment: protein shaker, gym gloves, earphones, weights, on dark concrete surface. Editorial lifestyle photography, square format. No text, no logos.',
    size: '1:1',
    isEnhance: false,
  },
  {
    name: 'insta-2',
    prompt: 'Close-up of muscular male hands gripping barbell knurling with chalk, gym background blurred, dramatic lighting on hands and forearm veins. Editorial fitness photography, square format. No text, no logos.',
    size: '1:1',
    isEnhance: false,
  },
  {
    name: 'insta-3',
    prompt: 'Athletic male doing weighted pull-ups on a metal bar, back muscles engaged, dark gym background, blue rim lighting, powerful dynamic action shot. Sports photography, square format. No logos.',
    size: '1:1',
    isEnhance: false,
  },
  {
    name: 'insta-4',
    prompt: 'Rows of polished iron dumbbells on a rack in a dark luxury gym, reflective floor, dramatic lighting, clean and powerful aesthetic. Architectural photography, square format. No text, no logos.',
    size: '1:1',
    isEnhance: false,
  },
  {
    name: 'insta-5',
    prompt: 'Male athlete performing barbell squat with heavy weight, intense concentration, powerlifting gym, chalk dust in air, dramatic spotlight from above. Action sports photography, square format. No logos.',
    size: '1:1',
    isEnhance: false,
  },
  {
    name: 'insta-6',
    prompt: 'Post-workout scene: protein shake on gym bench next to towel and earbuds, sweat on floor, blurred gym background, moody lifestyle fitness photography, square format. No text, no logos.',
    size: '1:1',
    isEnhance: false,
  },
];

// ===== HELPERS =====
function apiRequest(url, method, body) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path:     parsedUrl.pathname + parsedUrl.search,
      method,
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type':  'application/json',
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch(e) { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    const request = protocol.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        file.destroy();
        fs.unlink(dest, () => {});
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    });
    request.on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function pollTask(taskId, imageName) {
  const maxAttempts = 60;
  for (let i = 0; i < maxAttempts; i++) {
    await sleep(5000);
    const res = await apiRequest(`${POLL_BASE}?taskId=${taskId}`, 'GET');

    if (res.status !== 200) {
      console.log(`  ⏳ [${imageName}] Polling... (attempt ${i + 1})`);
      continue;
    }

    const flag = res.body?.data?.successFlag;
    if (flag === 1) {
      const urls = res.body?.data?.response?.resultUrls;
      if (urls && urls.length > 0) return urls[0];
      console.log(`  ⚠️ [${imageName}] No resultUrls found.`);
      return null;
    } else if (flag === 2) {
      console.log(`  ❌ [${imageName}] Generation failed.`);
      return null;
    }

    console.log(`  ⏳ [${imageName}] Generating... (attempt ${i + 1})`);
  }
  console.log(`  ⏰ [${imageName}] Timed out after ${maxAttempts} attempts.`);
  return null;
}

async function generateImage(img) {
  const ext  = img.size === '2:3' || img.size === '3:2' ? 'jpg' : 'jpg';
  const dest = path.join(IMAGES_DIR, `${img.name}.${ext}`);

  if (fs.existsSync(dest)) {
    console.log(`  ✅ [${img.name}] Already exists — skipping.`);
    return;
  }

  console.log(`\n🎨 Generating: ${img.name}`);
  console.log(`   Prompt: ${img.prompt.substring(0, 80)}...`);

  const res = await apiRequest(GENERATE_URL, 'POST', {
    prompt:        img.prompt,
    size:          img.size,
    isEnhance:     img.isEnhance,
    enableFallback: true,
    fallbackModel: 'FLUX_MAX',
  });

  if (res.status === 402) {
    console.error(`\n💳 INSUFFICIENT CREDITS — Top up at kie.ai and re-run. Script is resumable.`);
    process.exit(1);
  }

  if (res.status !== 200 || !res.body?.data?.taskId) {
    console.log(`  ⚠️ [${img.name}] Unexpected response:`, res.status, JSON.stringify(res.body).substring(0, 200));
    return;
  }

  const taskId = res.body.data.taskId;
  console.log(`  🔄 [${img.name}] Task ID: ${taskId} — polling...`);

  const imageUrl = await pollTask(taskId, img.name);
  if (!imageUrl) return;

  console.log(`  ⬇️  [${img.name}] Downloading from: ${imageUrl.substring(0, 60)}...`);
  await downloadFile(imageUrl, dest);
  console.log(`  ✅ [${img.name}] Saved to images/${img.name}.${ext}`);
}

// ===== MAIN =====
async function main() {
  console.log('╔════════════════════════════════════════╗');
  console.log('║   STNDRD — Image Generator (kie.ai)   ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`📦 ${IMAGES.length} images to generate`);
  console.log(`📁 Output: ${IMAGES_DIR}\n`);

  let success = 0;
  let skipped = 0;
  let failed  = 0;

  for (const img of IMAGES) {
    const dest = path.join(IMAGES_DIR, `${img.name}.jpg`);
    if (fs.existsSync(dest)) { skipped++; continue; }

    try {
      await generateImage(img);
      if (fs.existsSync(dest)) success++;
      else failed++;
    } catch (err) {
      console.error(`  ❌ [${img.name}] Error:`, err.message);
      failed++;
    }
  }

  console.log('\n╔════════════════════════════════════════╗');
  console.log(`║ ✅ Generated: ${String(success).padEnd(4)} ⏭️  Skipped: ${String(skipped).padEnd(4)} ❌ Failed: ${failed} ║`);
  console.log('╚════════════════════════════════════════╝');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
