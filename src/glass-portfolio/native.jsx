/* Native portfolio content for the original React/Three scene document.
 * Section handles and physical heights remain the source client's scroll input.
 * No second scroll controller, iframe, assistant or independent page track.
 */
import { r as h } from '../native-client/components-BdJai906.js';
import content from './content.json';

const { profile } = content;

const chapters = [
  { handle: 'sidekick', title: '关于我', en: 'About me', kind: 'about', copy: '体验设计、视觉表达与 AIGC 创意。' },
  { handle: 'agentic', title: '纷玩岛', en: 'Selected work / 01', project: 0, copy: '从观演需求出发，重新梳理移动端视觉与交互体验。' },
  { handle: 'online', title: '快手', en: 'Selected work / 02', project: 1, copy: '从双 11 晒单到双 12 选购，设计两套活动会场。' },
  { handle: 'retail', title: '朴朴超市', en: 'Selected work / 03', project: 2, copy: '把生鲜食材做成菜谱卡片和烧烤小游戏。' },
  { handle: 'marketing', title: '设计之外', en: 'Beyond design', kind: 'beyond', copy: '骑行、长跑，还有山里的风景。' },
];

// Keep only the five scene records used by the portfolio. Scene assets and handles
// keep the original scroll index. Each project has a local stage and fallback.
export function adaptCollections(original = []) {
  return chapters.map((chapter) => {
    const source = original.find(item => item.handle === chapter.handle);
    if (!source) throw new Error(`Missing original scene: ${chapter.handle}`);
    const project = content.projects[chapter.project];
    const cover = project?.cover || (chapter.kind === 'about'
      ? content.projects[0].cover : content.gallery[1].src);
    const stage = {
      projectScene: true,
      fallbackImage: {url:cover},
      fallbackImageOptimized: null,
      fallbackImageMobileOptimized: null,
      backgroundAssets: [],
      backgroundAnimation: {url:'/scene-assets/9b72fac81644/AgenticScene.theatre-project-state.json'},
    };
    return { ...source, ...stage, title: chapter.title, descriptionHtml: chapter.copy,
      organizedContent: [], nestedCollections: [], xxlCollections: [], bottomXxlCollections: [] };
  });
}

function scrollLink(id, getLenis, event) {
  const target = document.getElementById(id);
  if (!target) return;
  event?.preventDefault();
  const inset = id === 'sidekick' ? 0 : 96;
  const top = id === 'intro' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - inset);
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
      link.rel = 'stylesheet'; link.href = '/portfolio/native.css?v=20261222-pass'; link.dataset.nativePortfolio = '';
      document.head.append(link);
    }
    return () => document.documentElement.removeAttribute('data-portfolio-native');
  }, []);
  const links = [['intro', '个人介绍'], ['experience', '履历'], ['projects', '作品'], ['beyond', '日常']];
  return <header className="gp-header">
    <a className="gp-brand" href="#intro" onClick={e => scrollLink('intro', getLenis, e)}><b aria-hidden="true">GWP</b><span>GUO WENPENG</span><span className="sr-only">郭文鹏作品集首页</span></a>
    <nav className="gp-header-nav" aria-label="作品集导航">{links.map(([id,label]) => <a key={id} href={`#${id}`} onClick={e => scrollLink(id,getLenis,e)}>{label}</a>)}<a className="gp-contact" href="#contact" onClick={e => scrollLink('contact',getLenis,e)}>联系我</a></nav>
  </header>;
}

export function PortfolioHero({ getLenis }) {
  const frame=h.useRef(null);
  h.useLayoutEffect(()=>{
    const hero=frame.current, index=document.querySelector('[data-section-name="side-and-lines"]');
    const reveal=()=>{
      const h=innerHeight, y=Math.max(0,scrollY)/h, ratio=Math.min(y/.49,1);
      const fade=ratio*ratio*(3-2*ratio);
      hero.style.setProperty('--pass-fade',String(1-fade));
      hero.style.setProperty('--pass-offset',(-54*ratio)+'px');
      hero.inert=fade>.97;
      // The original index moves into the margin at 100px. Let the pass clear
      // its path before making it visible or keyboard-focusable.
      if(index){
        index.style.opacity=String(Math.min(1,Math.max(0,(y-1.19)/.27)));
        index.inert=y<1.2;
      }
    };
    reveal();
    window.addEventListener('scroll',reveal,{passive:true});
    window.addEventListener('resize',reveal);
    return ()=>{
      window.removeEventListener('scroll',reveal);
      window.removeEventListener('resize',reveal);
      if(index){index.inert=false;index.style.opacity='';}
    };
  },[]);
  return <div ref={frame} className="gp-hero-caption" id="intro">
    <div className="gp-pass-copy">
      <p className="gp-edition">PORTFOLIO <span/> 2026</p>
      <h1>{profile.name}<svg viewBox="0 0 48 48" aria-hidden="true">{Array.from({length:6},(_,i)=><path key={i} transform={`rotate(${i*30} 24 24)`} d="M24 1V47" fill="none" stroke="currentColor" strokeWidth="5.2" />)}</svg></h1>
      <p className="gp-role">{profile.title}<i lang="en">Experience Designer</i></p>
      <p className="gp-practice">交互体验<span/>运营视觉<span/>AIGC 创作</p>
    </div>
    <a className="gp-scroll-link" href="#sidekick" onClick={e => scrollLink('sidekick',getLenis,e)}>
      <svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 9v17m-7-7 7 7 7-7" fill="none" stroke="currentColor" strokeWidth="1.3"/></svg>
      <span>向下探索</span>
    </a>
    <div className="gp-hero-facts">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 8c0 5-7 10-7 10S3 13 3 8a7 7 0 0 1 14 0Z" fill="none" stroke="currentColor" strokeWidth="1.4"/><circle cx="10" cy="8" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.4"/></svg>
      {profile.location}<span/>福州大学 · {profile.graduation}
    </div>
  </div>;
}

function About() {
  return <article className="gp-glass gp-about-grid" id="experience">
    <div className="gp-profile">
      <img className="gp-portrait" src="/assets/portfolio/designer-portrait.webp" alt="郭文鹏" width="1344" height="1792" />
      <p className="gp-kicker">INTRODUCTION / 个人介绍</p>
      <h2>你好，我是{profile.name}。</h2>
      <p className="gp-lead">{profile.intro}</p>
      <p>{profile.bio}</p>
      <div className="gp-tags">{profile.disciplines.map(x => <span key={x}>{x}</span>)}</div>
      <p className="gp-tools">{profile.tools.join(' / ')}</p>
    </div>
    <div className="gp-resume"><p className="gp-kicker">EXPERIENCE / 履历</p>
      {content.experience.map(entry => <div key={entry.id} className="gp-resume-row">
        <time>{entry.period}</time>
        <h3>{entry.company}</h3>
        <p className="gp-resume-role">{entry.role}</p>
        <p>{entry.description}</p>
      </div>)}
    </div>
  </article>;
}

function Project({ index }) {
  const project = content.projects[index];
  return <article className="gp-glass gp-project" id={index === 0 ? 'projects' : project.id}>
    <div className="gp-project-head"><div><p className="gp-kicker">{project.category}</p><h2>{project.titleParts?.map(part => <span key={part} className="gp-event-name">{part}</span>) || project.title}</h2></div><span className="gp-project-number">0{index+1}</span></div>
    <a className="gp-project-cover" href={project.pdf} target="_blank" rel="noreferrer" aria-label={`查看${project.title}完整作品集`}><img src={project.cover} width={project.coverWidth} height={project.coverHeight} alt={project.title} loading="lazy" /></a>
    <div className="gp-project-meta"><p>{project.summary}</p><div className="gp-tags">{project.tools.slice(0,4).map(t => <span key={t}>{t}</span>)}</div></div>
    <div className="gp-project-copy"><div className="gp-copy-block"><p className="gp-kicker">MY ROLE / 我的职责</p><p>{project.role}</p></div><div className="gp-copy-block"><p className="gp-kicker">DESIGN / 设计方向</p><p>{project.subtitle}</p></div></div>
    <div className="gp-project-actions"><a href={project.pdf} target="_blank" rel="noreferrer">查看完整项目 <span>PDF · {project.pdfPageCount} PAGES</span></a></div>
  </article>;
}

function Beyond({ getLenis }) {
  const container = h.useRef(null);
  // Keep the end of the album clear of the fixed header, also in the static reader.
  h.useLayoutEffect(() => {
    const cards = Array.from(container.current.querySelectorAll('article'));
    function clearHeader() {
      const edge = innerWidth <= 600 ? 55 : innerWidth <= 939 ? 65 : 75;
      const tops = cards.map(card => card.getBoundingClientRect().top);
      cards.forEach((card, i) => {
        const y = edge - tops[i];
        card.style.maskImage = y > 0 ? `linear-gradient(transparent ${y}px, black ${y+14}px)` : '';
      });
    }
    clearHeader();
    window.addEventListener('scroll', clearHeader, {passive:true});
    window.addEventListener('resize', clearHeader);
    return () => {
      window.removeEventListener('scroll', clearHeader);
      window.removeEventListener('resize', clearHeader);
    };
  }, []);
  return <div className="gp-beyond" ref={container}>
    <article className="gp-glass" id="beyond">
      <p className="gp-kicker">BEYOND PIXELS / 设计之外</p>
      <h2>跑得更远，看得更多。</h2>
      <p className="gp-lead">我喜欢在骑行、长跑和旅行中记录沿途的风景。</p>
      <div className="gp-gallery">
        {[content.gallery[1], content.gallery[6], content.gallery[7]].map(g =>
          <figure key={g.src} data-photo={g.id}>
            <img src={g.src} alt={g.alt} width={g.width} height={g.height} loading="lazy" />
          </figure>)}
      </div>
    </article>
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
