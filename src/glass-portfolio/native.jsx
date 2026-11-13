/* Native portfolio content for the original React/Three scene document.
 * Section handles and physical heights remain the source client's scroll input.
 * No second scroll controller, iframe, assistant or independent page track.
 */
import { r as h } from '../native-client/components-BdJai906.js';
import content from './content.json';

const chapters = [
  { handle: 'sidekick', title: '关于我', en: 'About me', kind: 'about', copy: '体验设计、视觉表达与 AIGC 创意。' },
  { handle: 'agentic', title: '纷玩岛', en: 'Selected work / 01', project: 0, copy: '从观演需求出发，重新梳理移动端视觉与交互体验。' },
  { handle: 'online', title: '朴朴超市', en: 'Selected work / 02', project: 1, copy: '以运营视觉与 AIGC，连接活动创意和日常消费。' },
  { handle: 'retail', title: 'CHICHI', en: 'Selected work / 03', project: 2, copy: '从概念到角色，让想象拥有自己的形态。' },
  { handle: 'marketing', title: '设计之外', en: 'Beyond design', kind: 'beyond', copy: '长跑、旅行，以及像素之外的日常。' },
];

// Keep only the five scene records used by the portfolio. Scene assets and handles
// stay intact; commercial products and nested collections are never mounted.
export function adaptCollections(original = []) {
  return chapters.map((chapter) => {
    const source = original.find(item => item.handle === chapter.handle);
    if (!source) throw new Error(`Missing original scene: ${chapter.handle}`);
    return { ...source, title: chapter.title, descriptionHtml: chapter.copy,
      organizedContent: [], nestedCollections: [], xxlCollections: [], bottomXxlCollections: [] };
  });
}

function scrollLink(id, getLenis, event) {
  const target = document.getElementById(id);
  if (!target) return;
  event?.preventDefault();
  const top = id === 'intro' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - 96);
  const lenis = getLenis?.();
  if (lenis) lenis.scrollTo(top, { duration: 1.15 });
  else window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

export function PortfolioWordmark({ className = '' }) {
  return <span className={`gp-wordmark ${className}`}><span>郭文鹏</span><small>PORTFOLIO</small></span>;
}

export function PortfolioHeader({ getLenis }) {
  h.useEffect(() => {
    document.documentElement.setAttribute('data-portfolio-native', '');
    document.documentElement.lang = 'zh-CN';
    document.title = '郭文鹏 · 体验设计作品集';
    if (!document.querySelector('link[data-native-portfolio]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = '/portfolio/native.css'; link.dataset.nativePortfolio = '';
      document.head.append(link);
    }
    return () => document.documentElement.removeAttribute('data-portfolio-native');
  }, []);
  const links = [['intro', '个人介绍'], ['experience', '履历'], ['projects', '作品'], ['beyond', '日常']];
  return <header className="gp-header">
    <a className="gp-brand" href="#intro" onClick={e => scrollLink('intro', getLenis, e)}>GUO WENPENG <span>/ 体验设计师</span></a>
    <nav className="gp-header-nav" aria-label="作品集导航">{links.map(([id,label]) => <a key={id} href={`#${id}`} onClick={e => scrollLink(id,getLenis,e)}>{label}</a>)}<a className="gp-contact" href="#contact" onClick={e => scrollLink('contact',getLenis,e)}>联系我</a></nav>
  </header>;
}

export function PortfolioHero({ getLenis }) {
  return <div className="gp-hero-caption" id="intro">
    <div className="gp-hero-profile gp-glass">
      <p className="gp-kicker">PROFILE / 个人简介</p>
      <h1>郭文鹏<span>体验设计师</span></h1>
      <p>探索视觉、交互与 AIGC 创意融合。</p>
      <div className="gp-hero-facts"><span>FUZHOU · SHANGHAI</span><span>UI / UX · AIGC</span></div>
    </div>
    <a className="gp-scroll-link" href="#sidekick" onClick={e => scrollLink('sidekick',getLenis,e)}>向下探索 <span>SCROLL TO EXPLORE</span></a>
  </div>;
}

function About() {
  return <article className="gp-glass gp-about-grid" id="experience">
    <div className="gp-profile">
      <p className="gp-kicker">INTRODUCTION / 个人介绍</p>
      <h2>你好，我是郭文鹏。</h2>
      <p className="gp-lead">专注体验设计，探索视觉、交互与 AIGC 创意融合，以及坚持对 AI Coding 的不断探索。</p>
      <p>长跑培养了我的坚持与耐心。我始终相信，出色的设计，离不开长久不断的打磨。</p>
      <div className="gp-tags">{content.profile.disciplines.map(x => <span key={x}>{x}</span>)}</div>
      <p className="gp-tools">{content.profile.tools.join(' / ')}</p>
    </div>
    <div className="gp-resume"><p className="gp-kicker">EXPERIENCE / 履历</p>
      {content.experience.map((x,i) => <div key={x.id} className="gp-resume-row"><time>{x.period}</time><h3>{i === 1 ? '福州大学' : x.company}</h3><p className="gp-resume-role">{i === 1 ? '产品设计专业本科' : x.role}</p><p>{i === 0 ? '参与纷玩岛 App 核心页面 UI 设计与迭代，参与设计规范整理、组件库维护以及研发交付跟进。' : '学习产品设计、人机工程学、交互设计与视觉传达，探索 AI Coding 与 AIGC 辅助设计工作流。'}</p></div>)}
    </div>
  </article>;
}

const summaries = [
  '聚焦现场文娱与深度观演需求，针对纷玩岛 App 展开的全局视觉交互改版升级。',
  '围绕用户活跃提升与鲜食心智强化两大核心，参与朴朴超市大促活动的完整设计。',
  '负责 CHICHI 潮玩 IP 的完整设计流程，包含概念定位、角色造型、表情系统、场景插画与衍生应用。',
];
function Project({ index }) {
  const project = content.projects[index];
  return <article className="gp-glass gp-project" id={index === 0 ? 'projects' : project.id}>
    <div className="gp-project-head"><div><p className="gp-kicker">{project.category}</p><h2>{project.title}</h2></div><span className="gp-project-number">0{index+1}</span></div>
    <a className="gp-project-cover" href={project.pdf} target="_blank" rel="noreferrer" aria-label={`查看${project.title}完整作品集`}><img src={project.cover} width={project.coverWidth} height={project.coverHeight} alt={project.title} loading="lazy" /></a>
    <div className="gp-project-meta"><p>{summaries[index]}</p><div className="gp-tags">{project.tools.slice(0,4).map(t => <span key={t}>{t}</span>)}</div></div>
    <div className="gp-project-copy"><div className="gp-copy-block"><p className="gp-kicker">MY ROLE / 我的职责</p><p>{project.role}</p></div><div className="gp-copy-block"><p className="gp-kicker">DESIGN / 设计方向</p><p>{project.subtitle}</p></div></div>
    <div className="gp-project-actions"><a href={project.pdf} target="_blank" rel="noreferrer">查看完整项目 <span>PDF · {project.pdfPageCount} PAGES</span></a></div>
  </article>;
}

function Beyond({ getLenis }) {
  return <div className="gp-beyond">
    <article className="gp-glass" id="beyond"><p className="gp-kicker">BEYOND PIXELS / 设计之外</p><h2>跑得更远，看得更多。</h2><p className="gp-lead">长跑、旅行，让创作始终保持好奇。</p><div className="gp-gallery">{[content.gallery[0],content.gallery[3],content.gallery[7]].filter(Boolean).map(g => <figure key={g.src}><img src={g.src} alt={g.alt || '我的日常影像'} loading="lazy" /></figure>)}</div></article>
    <article className="gp-glass gp-contact-panel" id="contact"><div><p className="gp-kicker">CONTACT / 联系我</p><h2>期待与你合作。</h2><p>项目合作，或关于设计的交流。</p></div><div className="gp-contact-methods"><a href={content.contact.emailHref}><span>EMAIL</span><strong>{content.contact.email}</strong></a><div><span>WECHAT</span><strong>{content.contact.wechat}</strong></div><a href={content.contact.figma} target="_blank" rel="noreferrer"><span>FIGMA</span><strong>@cagwp66</strong></a></div></article>
    <footer className="gp-footer"><span>© 郭文鹏 · 作品集</span><a href="#intro" onClick={e => scrollLink('intro',getLenis,e)}>回到顶部</a></footer>
  </div>;
}

export function PortfolioChapter({ handle, sectionIndex = 0, getLenis }) {
  const chapter = chapters.find(item => item.handle === handle);
  if (!chapter) return null;
  return <section className={`gp-chapter gp-chapter-${chapter.kind || 'project'}`} id={handle} data-section-id={handle} data-section-index={sectionIndex} data-portfolio-chapter={chapter.kind || content.projects[chapter.project].id}>
    <div className="gp-chapter-inner">
      <div className="gp-scene-intro" data-section-hero="true"><p className="gp-kicker">{chapter.en}</p><h2 className="gp-scene-title">{chapter.title}</h2><p className="gp-scene-copy">{chapter.copy}</p></div>
      <div className="gp-reading">{chapter.kind === 'about' ? <About /> : chapter.kind === 'beyond' ? <Beyond getLenis={getLenis} /> : <Project index={chapter.project} />}</div>
    </div>
  </section>;
}
