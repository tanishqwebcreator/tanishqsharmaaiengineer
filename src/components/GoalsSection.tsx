import React from 'react';
import { ABOUT_DATA } from '../data/aboutData';

interface GoalsSectionProps {
  chapterNum: string;
}

export const GoalsSection: React.FC<GoalsSectionProps> = ({ chapterNum }) => {
  return (
    <section
      className="section ab--goals"
      id="ab-goals"
      data-chapter
      data-label="Philosophy"
      data-surface="paper"
    >
      <div className="shell">
        <div className="section__head">
          <div className="section__intro">
            <span className="eyebrow">
              <span className="ab__num">{chapterNum}</span>Philosophy
            </span>
            <h2 className="t-display lines" data-reveal>
              <span>
                <span>Core principles.</span>
              </span>
              <span>
                <span className="soft">How ideas become real.</span>
              </span>
            </h2>
          </div>
        </div>
        <ol className="ab__goals" data-goals>
          {ABOUT_DATA.goals.map((g, i) => (
            <li key={g.title} className="ab__goal" data-reveal>
              <span className="ab__goal-num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="ab__goal-title">{g.title}</h3>
                <p className="ab__goal-body">{g.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
