import React, {useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import lottie, {type AnimationItem} from 'lottie-web';
import files from './data/lottie-files.json';
import metadata from './data/lottie-meta.json';
import './lottie-preview.css';

type LottieFile = {
  id: string;
  filename: string;
  relativePath: string;
  publicPath: string;
  folder: string;
  width: number;
  height: number;
  fr: number;
  ip: number;
  op: number;
  durationSeconds: number;
  fileSize: number;
};

type LottieMeta = {
  title?: string;
  category?: string;
  tags?: string[];
  note?: string;
};

const categoryOptions = [
  'AI/智能助手',
  '数据分析',
  '图表看板',
  '财务/增长',
  '电商/订单',
  '办公协作',
  '开发技术',
  '搜索/扫描',
  '加载/状态',
  '社媒营销',
  '其他',
];
const categories = ['全部', ...categoryOptions];
type LottieLibraryResponse = {
  files: LottieFile[];
  metadata: Record<string, LottieMeta>;
  error?: string;
};
type LottieMetaResponse = {
  metadata: Record<string, LottieMeta>;
  error?: string;
};

const initialLottieFiles = files as LottieFile[];
const initialLottieMetadata = metadata as Record<string, LottieMeta>;

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const copyText = async (text: string) => {
  await navigator.clipboard.writeText(text);
};

const createRemotionSnippet = (file: LottieFile) => {
  const durationFrames = Math.max(1, Math.round((file.op - file.ip) || 90));
  return `<LottieLayer
  src="${file.publicPath}"
  x={120}
  y={320}
  width={360}
  height={360}
  startFrame={0}
  durationFrames={${durationFrames}}
  loop
/>`;
};

const categoryMatches = (category: string, file: LottieFile, meta: LottieMeta): boolean => {
  if (category === '全部') {
    return true;
  }

  return (meta.category || '其他') === category;
};

function LottiePreview({src}: {src: string}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }

    const animation: AnimationItem = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'canvas',
      loop: true,
      autoplay: true,
      path: src,
    });

    return () => {
      animation.destroy();
    };
  }, [src]);

  return <div ref={containerRef} className="lottiePreviewCanvas" />;
}

function LottieCard({
  file,
  metadataByPath,
  onCategoryChange,
}: {
  file: LottieFile;
  metadataByPath: Record<string, LottieMeta>;
  onCategoryChange: (file: LottieFile, category: string) => Promise<void>;
}) {
  const meta = metadataByPath[file.publicPath] ?? {};
  const [copied, setCopied] = useState<'path' | 'code' | null>(null);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [categoryMessage, setCategoryMessage] = useState('');

  const handleCopy = async (type: 'path' | 'code') => {
    await copyText(type === 'path' ? file.publicPath : createRemotionSnippet(file));
    setCopied(type);
    window.setTimeout(() => setCopied(null), 1300);
  };

  const handleCategoryChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextCategory = event.target.value;
    setIsSavingCategory(true);
    setCategoryMessage('保存中...');

    try {
      await onCategoryChange(file, nextCategory);
      setCategoryMessage('已保存');
      window.setTimeout(() => setCategoryMessage(''), 1400);
    } catch (error) {
      setCategoryMessage(error instanceof Error ? error.message : '保存失败');
    } finally {
      setIsSavingCategory(false);
    }
  };

  return (
    <article className="lottieCard">
      <div className="previewBox">
        <LottiePreview src={file.publicPath} />
      </div>

      <div className="cardBody">
        <div className="titleRow">
          <div>
            <h2>{meta.title || file.filename}</h2>
            <p className="fileName">{file.filename}</p>
          </div>
        </div>

        <code className="pathText">{file.publicPath}</code>

        <label className="categoryEditor">
          <span>分类</span>
          <select value={meta.category || '其他'} onChange={handleCategoryChange} disabled={isSavingCategory}>
            {categoryOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {categoryMessage ? <em>{categoryMessage}</em> : null}
        </label>

        <dl className="metricGrid">
          <div>
            <dt>w / h</dt>
            <dd>
              {file.width} / {file.height}
            </dd>
          </div>
          <div>
            <dt>fr</dt>
            <dd>{file.fr}</dd>
          </div>
          <div>
            <dt>ip / op</dt>
            <dd>
              {file.ip} / {file.op}
            </dd>
          </div>
          <div>
            <dt>时长</dt>
            <dd>{file.durationSeconds.toFixed(2)}s</dd>
          </div>
          <div>
            <dt>大小</dt>
            <dd>{formatFileSize(file.fileSize)}</dd>
          </div>
        </dl>

        <div className="tagRow">
          <span className="categoryTag">{meta.category || '其他'}</span>
          {(meta.tags ?? []).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        {meta.note ? <p className="noteText">{meta.note}</p> : <p className="noteText empty">暂无备注</p>}

        <div className="buttonRow">
          <button type="button" onClick={() => handleCopy('path')}>
            {copied === 'path' ? '已复制路径' : '复制路径'}
          </button>
          <button type="button" className="primaryButton" onClick={() => handleCopy('code')}>
            {copied === 'code' ? '已复制代码' : '复制 Remotion 代码'}
          </button>
        </div>
      </div>
    </article>
  );
}

function LottiePreviewApp() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('全部');
  const [libraryFiles, setLibraryFiles] = useState<LottieFile[]>(initialLottieFiles);
  const [metadataByPath, setMetadataByPath] = useState<Record<string, LottieMeta>>(initialLottieMetadata);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState('');

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshMessage('正在刷新素材库...');

    try {
      const response = await fetch('/api/lottie-index', {method: 'POST'});
      const payload = (await response.json()) as LottieLibraryResponse;

      if (!response.ok) {
        throw new Error(payload.error || '刷新失败');
      }

      setLibraryFiles(payload.files);
      setMetadataByPath(payload.metadata);
      setRefreshMessage(`已更新，当前 ${payload.files.length} 个素材`);
    } catch (error) {
      setRefreshMessage(error instanceof Error ? error.message : '刷新失败');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCategoryChange = async (file: LottieFile, nextCategory: string) => {
    const nextMeta = {
      ...(metadataByPath[file.publicPath] ?? {}),
      category: nextCategory,
    };

    setMetadataByPath((current) => ({
      ...current,
      [file.publicPath]: nextMeta,
    }));

    const response = await fetch('/api/lottie-meta', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        publicPath: file.publicPath,
        meta: nextMeta,
      }),
    });
    const payload = (await response.json()) as LottieMetaResponse;

    if (!response.ok) {
      throw new Error(payload.error || '保存失败');
    }

    setMetadataByPath(payload.metadata);
  };

  const filteredFiles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return libraryFiles.filter((file) => {
      const meta = metadataByPath[file.publicPath] ?? {};
      const searchable = [
        file.filename,
        file.publicPath,
        file.relativePath,
        file.folder,
        meta.title,
        meta.category,
        meta.note,
        ...(meta.tags ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(normalizedQuery) && categoryMatches(category, file, meta);
    });
  }, [category, libraryFiles, metadataByPath, query]);

  return (
    <main className="lottiePreviewPage">
      <header className="pageHeader">
        <div>
          <p className="eyebrow">Remotion Asset Library</p>
          <h1>Lottie 素材预览</h1>
          <p className="summary">
            共 {libraryFiles.length} 个素材，当前显示 {filteredFiles.length} 个
          </p>
        </div>
        <div className="headerActions">
          <button type="button" className="refreshButton" onClick={handleRefresh} disabled={isRefreshing}>
            {isRefreshing ? '刷新中...' : '刷新素材库'}
          </button>
          <div className="commandHint">npm run lottie:index</div>
          {refreshMessage ? <p className="refreshMessage">{refreshMessage}</p> : null}
        </div>
      </header>

      <section className="toolbar" aria-label="筛选工具">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索文件名、路径、标签或备注"
          type="search"
        />
        <div className="categoryTabs">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {filteredFiles.length > 0 ? (
        <section className="cardGrid">
          {filteredFiles.map((file) => (
            <LottieCard
              key={file.id}
              file={file}
              metadataByPath={metadataByPath}
              onCategoryChange={handleCategoryChange}
            />
          ))}
        </section>
      ) : (
        <section className="emptyState">
          <h2>没有找到匹配的 Lottie</h2>
          <p>把 JSON 文件放进 public/lottie 后运行 npm run lottie:index。</p>
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<LottiePreviewApp />);
