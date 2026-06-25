const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const rootDir = process.cwd();
const publicLottieDir = path.join(rootDir, 'public', 'lottie');
const dataDir = path.join(rootDir, 'scripts', 'lottie-preview', 'data');
const filesIndexPath = path.join(dataDir, 'lottie-files.json');
const metadataPath = path.join(dataDir, 'lottie-meta.json');

const ensureDir = (dir) => {
  fs.mkdirSync(dir, {recursive: true});
};

const toPosixPath = (value) => value.split(path.sep).join('/');

const getJsonFiles = (dir) => {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const entries = fs.readdirSync(dir, {withFileTypes: true});
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return getJsonFiles(fullPath);
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith('.json')) {
      return [fullPath];
    }

    return [];
  });
};

const readLottieMetadata = (filePath) => {
  const stats = fs.statSync(filePath);
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  const relativeToLottieDir = toPosixPath(path.relative(publicLottieDir, filePath));
  const relativePath = `public/lottie/${relativeToLottieDir}`;
  const publicPath = `/lottie/${relativeToLottieDir}`;
  const filename = path.basename(filePath);
  const folder = toPosixPath(path.dirname(relativeToLottieDir));
  const width = Number(parsed.w ?? 0);
  const height = Number(parsed.h ?? 0);
  const fr = Number(parsed.fr ?? 0);
  const ip = Number(parsed.ip ?? 0);
  const op = Number(parsed.op ?? 0);
  const durationSeconds = fr > 0 ? (op - ip) / fr : 0;
  const id = crypto.createHash('sha1').update(publicPath).digest('hex').slice(0, 12);

  return {
    id,
    filename,
    relativePath,
    publicPath,
    folder: folder === '.' ? '' : folder,
    width,
    height,
    fr,
    ip,
    op,
    durationSeconds: Number(durationSeconds.toFixed(3)),
    fileSize: stats.size,
  };
};

const sortByPublicPath = (a, b) => a.publicPath.localeCompare(b.publicPath, 'zh-Hans-CN');

const categoryRules = [
  {
    category: 'AI/智能助手',
    keywords: ['ai ', 'ai-', 'ai_', 'artificial intelligence', 'chatbot', 'assistant', 'bot', 'job screening'],
  },
  {
    category: '数据分析',
    keywords: ['analytics', 'analysis', 'data analysis', 'isometric data'],
  },
  {
    category: '图表看板',
    keywords: ['chart', 'graph', 'dashboard', 'visualization', 'statistics'],
  },
  {
    category: '财务/增长',
    keywords: ['finance', 'financial', 'money', 'investment', 'business financial', 'sales goals'],
  },
  {
    category: '电商/订单',
    keywords: ['ecommerce', 'order', 'delivery', 'shop', 'store'],
  },
  {
    category: '办公协作',
    keywords: [
      'working',
      'work from home',
      'working day',
      'team',
      'teamwork',
      'office',
      'accountant',
      'programmers',
      'relaxing',
      'man working',
      'working man',
      'group working',
    ],
  },
  {
    category: '开发技术',
    keywords: ['developer', 'programming', 'computer', 'tech startup', 'uiux'],
  },
  {
    category: '搜索/扫描',
    keywords: ['search', 'scanning', 'extraction', 'seo'],
  },
  {
    category: '加载/状态',
    keywords: ['loading', 'success', 'available 24 hours', '24 hours'],
  },
  {
    category: '社媒营销',
    keywords: ['social media', 'network', 'marketing'],
  },
];

const inferCategory = (file) => {
  const haystack = `${file.filename} ${file.publicPath} ${file.folder}`.toLowerCase();
  const match = categoryRules.find((rule) => rule.keywords.some((keyword) => haystack.includes(keyword)));
  return match?.category ?? '其他';
};

const preserveExistingMetadata = (files) => {
  const existing = fs.existsSync(metadataPath) ? JSON.parse(fs.readFileSync(metadataPath, 'utf8')) : {};
  let changed = false;

  for (const file of files) {
    if (!existing[file.publicPath]) {
      existing[file.publicPath] = {title: '', category: inferCategory(file), tags: [], note: ''};
      changed = true;
      continue;
    }

    if (!existing[file.publicPath].category) {
      existing[file.publicPath].category = inferCategory(file);
      changed = true;
    }
  }

  if (changed || !fs.existsSync(metadataPath)) {
    fs.writeFileSync(metadataPath, `${JSON.stringify(existing, null, 2)}\n`, 'utf8');
  }
};

ensureDir(publicLottieDir);
ensureDir(dataDir);

const files = getJsonFiles(publicLottieDir)
  .map((filePath) => {
    try {
      return readLottieMetadata(filePath);
    } catch (error) {
      console.warn(`Skipping invalid Lottie JSON: ${filePath}`);
      console.warn(error instanceof Error ? error.message : String(error));
      return null;
    }
  })
  .filter(Boolean)
  .sort(sortByPublicPath);

fs.writeFileSync(filesIndexPath, `${JSON.stringify(files, null, 2)}\n`, 'utf8');
preserveExistingMetadata(files);

console.log(`Generated ${toPosixPath(path.relative(rootDir, filesIndexPath))} with ${files.length} Lottie file(s).`);
