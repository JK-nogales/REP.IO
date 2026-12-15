import React, { useCallback, useState } from 'react';
import { Activity, ShieldCheck } from 'lucide-react';
import Camera from './components/Camera.jsx';
import IntroOverlay from './components/IntroOverlay.jsx';
import Rehabilitation from './components/Rehabilitation.jsx';
import Research from './components/Research.jsx';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [activeView, setActiveView] = useState('movement');
  const finishIntro = useCallback(() => setShowIntro(false), []);

  return (
    <main className="app-shell">
      {showIntro && <IntroOverlay onFinish={finishIntro} />}
      <header className="app-header">
        <a className="wordmark" href="#top" aria-label="Rep.io home">
          <span className="wordmark-icon"><Activity size={17} /></span>
          <span id="wm-text">Rep<b>.io</b></span>
        </a>
        <nav className="app-navigation" aria-label="Main navigation">
          <button type="button" className={activeView === 'movement' ? 'is-active' : ''} aria-current={activeView === 'movement' ? 'page' : undefined} onClick={() => setActiveView('movement')}>Movement lab</button>
          <button type="button" className={activeView === 'rehabilitation' ? 'is-active' : ''} aria-current={activeView === 'rehabilitation' ? 'page' : undefined} onClick={() => setActiveView('rehabilitation')}>Rehabilitation</button>
          <button type="button" className={activeView === 'research' ? 'is-active' : ''} aria-current={activeView === 'research' ? 'page' : undefined} onClick={() => setActiveView('research')}>Research</button>
        </nav>
        <div className="privacy-note"><ShieldCheck size={15} /><span>On-device only</span></div>
      </header>

      <div className="page-content" id="top">
        {activeView === 'movement' ? (
          <>
            <section className="intro">
              <span className="eyebrow">MOVEMENT LAB / 01</span>
              <h1>REP<em>.IO</em></h1>
              <p>Real-time pose tracking, right in your browser.</p>
            </section>

            <Camera />

            <footer className="instruction-line">
              <span className="instruction-index">01</span>
              <span>Place the phone sideways, full body in frame.</span>
              <span className="local-badge"><i /> No video leaves your device</span>
            </footer>
          </>
        ) : activeView === 'rehabilitation' ? <Rehabilitation /> : <Research />}
      </div>
    </main>
  );
}