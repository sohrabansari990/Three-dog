import React from 'react';
import { PROJECTS } from '../data/projects';

/* ── Sections – all 2D HTML content ── */

export const SectionHero = () => (
  <section className="section-hero">
    <div className='hero-main '>
      <div className="hero-left">
        <div className="hero-showreel ">Our Showreel</div>
        <h1 className="hero-title">
          We Make<br />Good Shit
        </h1>
      </div>
      <div className="hero-right">
        <p className="hero-lead">
          Dogstudio is a multidisciplinary creative studio at the intersection of art, design and technology.
        </p>
        <p className="hero-body">
          Our goal is to deliver amazing experiences that make people talk, and build strategic value for brands, tech, entertainment, arts &amp; culture.
        </p>
        <div className="hero-links">
          {['Facebook', 'Instagram', 'Dribbble', 'Twitter', 'Newsletter'].map(l => (
            <a key={l} href="#">{l}</a>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export const SectionProjects = ({ activeProject, onHover }) => (
  <section className="section-projects">
    <div className='projects-main'>

      <p className="projects-label">Featured Projects</p>
      {PROJECTS.map((p) => (
        <div
          key={p.id}
          className={`project-item${activeProject?.id === p.id ? ' active' : ''}`}
          style={{
            '--project-bg': `url(${p.bgImage})`,
            '--project-color': p.bgColor || '#03133a',
          }}
          onMouseEnter={() => onHover(p)}
          onMouseLeave={() => onHover(null)}
        >
          <span className="project-period">{p.period}</span>
          <span className="project-category">{p.category}</span>
          <span className="project-title">{p.title}</span>
          <span className="project-summary">{p.description}</span>
        </div>
      ))}
    </div>
  </section>
);

export const SectionCrafting = () => (
  <section className="section-crafting">
    <div className='end-main'>
      <div className='end-left'>
        <p className="crafting-label">This Is How We Do It</p>
        <h2 className="crafting-title">
          We're crafting<br/>emotional<br />experiences aimed <br/>
          at improving <br/>
          results
        </h2>
      </div>
      <div className='bottom-paragraph'>
        <div className='bottom-left'>
          <p className="crafting-body1">
            Dogstudio is a design & technology firm working globally from our offices based in Belgium and Chicago.
            Our strong focus on producing high quality & emotional brandings, digital products and experiences became a signature.
          </p>
          <a href="#">Discover our values</a>
        </div>
      <p className="crafting-body">
        We’re passionate about moving people and solving problems for the likes of Microsoft, The Museum of Science And Industry Of Chicago, The Kennedy Center of Washington, Dragone, Quanta Magazine, and many more.
      </p>
      </div>
    </div>
    <div />
  </section>
);

export const SiteFooter = () => (
  <footer className="site-footer">
    <div className='footer-main'>
      <div className="footer-top">
        <div className="footer-cities">
          <span>Chicago <span className="red-dot">.</span></span>
          <span>Amsterdam <span className="red-dot">.</span></span>
          <span>Paris <span className="red-dot">.</span></span>
        </div>
        <div className="footer-social-wrapper">
          <div className="footer-wmgs">
            We<br/>Make<br/>Good<br/>Shit
          </div>
          <div className="footer-social">
            Fb / Ins / Dri / Tw
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="footer-contact">
          <span className="text-muted">We'd love to hear from you</span>
          <span className="text-line"></span>
          <a href="mailto:hello@dogstudio.be">hello@dogstudio.be</a>
        </div>
        <div className="footer-legal">
          <a href="#">Privacy Policy</a>
          <a className="footer-credit" href="https://sohrabalefi.me" target="_blank" rel="noreferrer">
            Sohrab Alefi
          </a>
          <span className="text-line"></span>
          <span>Language: 🇺🇸 English</span>
        </div>
      </div>
    </div>
  </footer>
);
