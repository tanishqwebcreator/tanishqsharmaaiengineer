import React from 'react';
import { ABOUT_DATA } from '../data/aboutData';

interface TimelineSectionProps {
  chapterNum: string;
}

export const TimelineSection: React.FC<TimelineSectionProps> = ({ chapterNum }) => {
  return (
    <section
      className="section"
      id="timeline"
      data-chapter
      data-label="Experience & Journey"
      data-surface="light"
    >
      <div className="shell">
        <div className="section__head">
          <div className="section__intro">
            <span className="eyebrow">
              <span className="ab__num">{chapterNum}</span>Experience &amp; Journey
            </span>
            <h2 className="t-display lines" data-reveal>
              <span>
                <span>Build instead of imagining.</span>
              </span>
              <span>
                <span className="soft">Learn through making.</span>
              </span>
            </h2>
          </div>
          <p className="section__aside" data-reveal>
            Independent digital products, AI research, interactive games, and technology ventures —
            each discipline sharpening the next.
          </p>
        </div>

        <ol className="road" data-road>
          {ABOUT_DATA.road.map((item, idx) => (
            <li
              key={`${item.badge}-${item.title}`}
              className="road__row"
              data-reveal
              style={{ '--d': idx % 3 } as React.CSSProperties}
            >
              <span className="road__num">{String(idx + 1).padStart(2, '0')}</span>
              <span className="road__year">{item.badge}</span>
              <span className="road__what">
                <span className="road__title">{item.title}</span>
                <span className="road__where">{item.where}</span>
              </span>
              <span className="road__kind pill">{item.kind.trim()}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
