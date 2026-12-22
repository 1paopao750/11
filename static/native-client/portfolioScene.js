// Keep the original single renderer and scroll timeline. Each project mounts its own models.
import { r as React } from './components-BdJai906.js';
import { u as useSheet, S as Sheet, E as Effects } from './Effects-Co92NzQw.js';
import { C as Camera } from './Butterflies-pNugjQAd.js';
import { d as useFrame, u as useThree } from './Background-DpyJh-o1.js';
import { a as sections, b as loading } from './(_locale).editions.winter2026-CdSmWtXg.js';


const el = React.createElement;
function Show({sheet,buildStage,handle}) {
  const host = React.useRef(null);
  const model = React.useRef(null);
  const { scene, size } = useThree();
  React.useLayoutEffect(() => {
    const stage = buildStage();
    const parent = host.current;
    parent.add(stage.root);
    model.current = stage;
    return () => {
      model.current = null;
      parent.remove(stage.root);
      stage.dispose();
    };
  }, []);
  // Keep chapter labels clear of the pinned navigation during scroll.
  React.useEffect(() => {
    const intro = document.querySelector('#'+handle+' .gp-scene-intro');
    if(!intro) return;
    function fadeUnderNav() {
      const y = Math.max(0, (innerWidth <= 768 ? 58 : 81) - intro.getBoundingClientRect().top);
      intro.style.maskImage = y ? 'linear-gradient(transparent '+y+'px, black '+(y+26)+'px)' : '';
    }
    fadeUnderNav();
    window.addEventListener('scroll', fadeUnderNav, {passive:true});
    window.addEventListener('resize', fadeUnderNav);
    return () => {
      window.removeEventListener('scroll', fadeUnderNav);
      window.removeEventListener('resize', fadeUnderNav);
      intro.style.maskImage = '';
    };
  }, []);
  useFrame(({clock}) => {
    const camera = scene.getObjectByProperty('type','PerspectiveCamera');
    if (!camera || !model.current) return;
    model.current.update(sheet.sequence.position, clock.elapsedTime, size, camera);
    // Restored scroll positions can mount a distant chapter without the hero.
    if (!loading.getState().isLoaded && sections.getState().activeSection === scene.userData.sectionIndex) {
      loading.getState().setIsLoaded(true);
    }
  });
  return el('group', {ref:host,name:handle+' • live'});
}

// Theatre keys must be distinct even though the five chapters use the same camera path.
export function portfolioScene(handle, name, buildStage) {
  return function PortfolioScene({ sectionIndex, data }) {
    const sheet = useSheet({ name, stateUrl:data.backgroundAnimation.url, sectionIndex });
    if (!sheet) return null;
    return el(Sheet, {sheet},
      el(Effects,{theatreKey:'effects'}),
      el(Camera,{theatreKey:'camera',position:[0,0,4]}),
      el(Show,{sheet,buildStage,handle}));
  };
}
