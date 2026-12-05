import { categories } from '../data/mockData';
import { SectionHeading } from './SectionHeading';

const categoryValues: Record<string, string> = {
  'Education & Learning': 'EDUCATION_LEARNING',
  'Technology & Digital Skills': 'TECHNOLOGY_DIGITAL_SKILLS',
  'Career & Professional Development': 'CAREER_PROFESSIONAL_DEVELOPMENT',
  'Mentorship & Guidance': 'MENTORSHIP_GUIDANCE',
  'Sports & Coaching': 'SPORTS_COACHING',
  'Volunteering & Social Services': 'VOLUNTEERING_SOCIAL_SERVICES',
  Entrepreneurship: 'ENTREPRENEURSHIP',
  'Arts & Culture': 'ARTS_CULTURE',
};

export function CategorySection() {
  return (
    <section className="section section--soft" id="categories">
      <div className="shell">
        <SectionHeading eyebrow="Explore by focus" title="Explore opportunities across every field" description="From a first lesson to a fresh venture, find the people and pathways that move you forward." />
        <div className="category-grid">
          {categories.map((category) => <a className="category-card" key={category.name} href={`/talents?category=${encodeURIComponent(categoryValues[category.name])}`}><span className={`category-card__icon category-card__icon--${category.tone}`}>{category.icon}</span><span className="category-card__body"><b>{category.name}</b><small>{category.description}</small></span><span className="category-card__arrow" aria-hidden="true">↗</span></a>)}
        </div>
      </div>
    </section>
  );
}
