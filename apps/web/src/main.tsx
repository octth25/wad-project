import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  return <main className="shell">
    <header><div className="brand"><span className="brand-icon">C</span> ClubFlow</div><span className="role">Executive workspace</span></header>
    <section className="hero"><p className="eyebrow">RECRUITMENT, TOGETHER</p><h1>Build your next<br/><span>great team.</span></h1><p className="intro">One clear place to run your club’s recruitment, from the first application to the final interview.</p><a className="button" href="#campaigns">Explore campaigns <span aria-hidden="true">→</span></a></section>
    <section id="campaigns" className="campaign"><div><p className="eyebrow">GETTING STARTED</p><h2>Your recruitment workspace is ready.</h2><p>Create a campaign to organize departments, positions and applications.</p></div><div className="steps"><div><b>01</b><span>Campaign setup</span></div><div><b>02</b><span>Application review</span></div><div><b>03</b><span>Interview schedule</span></div></div></section>
    <footer>ClubFlow <span>Recruitment made clear.</span></footer>
  </main>;
}

fetch('/api/health').catch(() => undefined);
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
