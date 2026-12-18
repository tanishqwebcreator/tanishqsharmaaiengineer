import React, { useState } from 'react';
import { ABOUT_DATA } from '../data/aboutData';

interface SwitchSectionProps {
  chapterNum: string;
}

export const SwitchSection: React.FC<SwitchSectionProps> = ({ chapterNum }) => {
  const [isCraft, setIsCraft] = useState(false);

  return (
    <section
      className="ab ab--switch section"
      id="ab-switch"
      data-chapter
      data-label="Skills & Focus"
      data-surface="void"
    >
      <div className="grain" aria-hidden="true" />
      <div className="shell">
        <div className="section__head">
          <div className="section__intro">
            <span className="eyebrow">
              <span className="ab__num">{chapterNum}</span>Technical Skills &amp; Craft
            </span>
            <h2 className="t-display lines" data-reveal>
              <span>
                <span>Where Intelligence.</span>
              </span>
              <span>
                <span className="soft">Meets Product Craft.</span>
              </span>
            </h2>
          </div>
          <p className="section__aside" data-reveal>
            Flip the switch.
          </p>
        </div>

        <div className="card abs-card" data-reveal>
          <div className="abs">
            <span className={`abs__side abs__side--it${!isCraft ? ' is-on' : ''}`} data-side="it">
              TECH
            </span>
            <button
              className="abs__toggle"
              type="button"
              role="switch"
              aria-checked={isCraft}
              aria-label="Switch between AI and Systems Engineering and Creative Product Craft"
              onClick={() => setIsCraft((prev) => !prev)}
            >
              <span className="abs__track">
                <span className="abs__knob" />
              </span>
            </button>
            <span className={`abs__side abs__side--cmd${isCraft ? ' is-on' : ''}`} data-side="cmd">
              CRAFT
            </span>
          </div>

          <div className="abs__panels">
            {(['it', 'cmd'] as const).map((side) => {
              const panel = ABOUT_DATA.switchPanels[side];
              const active = (side === 'cmd') === isCraft;
              return (
                <div
                  key={side}
                  className={`abs__panel${active ? ' is-on' : ''}`}
                  data-side={side}
                  data-panel={side}
                  aria-hidden={!active}
                >
                  <h3 className="abs__heading t-narrative">{panel.heading}</h3>
                  <p className="abs__body">
                    {panel.body}
                    {panel.tags ? <em className="ab__todo">{panel.tags}</em> : null}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="skills-block">
          <div className="skills-block__head" data-reveal>
            <span className="eyebrow">Capabilities</span>
            <p className="skills-block__note">
              Eleven core disciplines across AI systems, software engineering, 3D worlds, and venture building.
            </p>
          </div>
          <div className="skills-grid" data-testid="skills-grid">
            {ABOUT_DATA.skillCategories.map((skill, idx) => (
              <article
                key={skill.id}
                className="card skill-card"
                data-reveal
                style={{ '--d': idx % 3 } as React.CSSProperties}
              >
                <div className="skill-card__top">
                  <span className="card__num">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="pill">{skill.domain}</span>
                </div>
                <h3 className="t-title skill-card__title">{skill.title}</h3>
                <p>{skill.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
