import { useState, type FormEvent } from 'react';
import { TALENT_CATEGORY_OPTIONS } from '../services/talentService';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

type TalentSearchProps = {
  onNavigate: (path: string) => void;
};

export function TalentSearch({ onNavigate }: TalentSearchProps) {
  const [skill, setSkill] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (skill.trim()) params.set('skill', skill.trim());
    if (category) params.set('category', category);
    if (location.trim()) params.set('location', location.trim());
    onNavigate(`/talents${params.size ? `?${params.toString()}` : ''}`);
  }

  return (
    <section className="search-section" id="talent">
      <div className="shell">
        <SectionHeading
          eyebrow="Smart Talent Discovery"
          title="Find the exact expertise your community needs"
          description="Search verified educators, developers, mentors, sports coaches, and volunteers across Vavuniya and Sri Lanka."
        />

        <form className="talent-search__panel" onSubmit={submit}>
          <label className="search-field search-field--wide">
            <span className="search-field__icon">
              <Icon name="search" size={19} />
            </span>
            <span className="search-field__content">
              <small>Skill, qualification or expertise</small>
              <input
                value={skill}
                onChange={(event) => setSkill(event.target.value)}
                placeholder="e.g. Java, Applied Mathematics, English, Coaching"
              />
            </span>
          </label>

          <label className="search-field">
            <span className="search-field__icon">
              <Icon name="layers" size={18} />
            </span>
            <span className="search-field__content">
              <small>Focus area</small>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">All categories</option>
                {TALENT_CATEGORY_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </span>
            <Icon name="chevron" size={16} />
          </label>

          <label className="search-field">
            <span className="search-field__icon">
              <Icon name="map" size={18} />
            </span>
            <span className="search-field__content">
              <small>Location</small>
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Vavuniya, Colombo, Remote..."
              />
            </span>
          </label>

          <button className="button button--primary search-submit" type="submit">
            <span>Search Network</span>
            <Icon name="arrow" size={17} />
          </button>
        </form>

        <div className="search-results">
          <span>Popular searches:</span>
          <div className="search-results__chips">
            {[
              { label: 'Java Developers', path: '/talents?skill=Java' },
              { label: 'Vavuniya Mentors', path: '/mentors' },
              { label: 'STEM & Mathematics', path: '/talents?category=EDUCATION_LEARNING' },
              { label: 'Internships & Scholarships', path: '/opportunities?category=INTERNSHIP' },
              { label: 'Civic Volunteering', path: '/opportunities?category=VOLUNTEERING' },
            ].map((chip) => (
              <button key={chip.label} type="button" onClick={() => onNavigate(chip.path)}>
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
