import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

type CategorySectionProps = {
  onNavigate: (path: string) => void;
};

const categoryCards = [
  { icon: 'book', name: 'Education & Learning', value: 'EDUCATION_LEARNING', description: 'Tutors, lecturers and lifelong learning guides.', tone: 'mint' },
  { icon: 'spark', name: 'Technology & Digital Skills', value: 'TECHNOLOGY_DIGITAL_SKILLS', description: 'Engineers, designers and digital builders.', tone: 'blue' },
  { icon: 'briefcase', name: 'Career & Professional Development', value: 'CAREER_PROFESSIONAL_DEVELOPMENT', description: 'Interview prep, CVs and career strategy.', tone: 'amber' },
  { icon: 'users', name: 'Mentorship & Guidance', value: 'MENTORSHIP_GUIDANCE', description: 'Experienced voices ready to mentor learners.', tone: 'rose' },
  { icon: 'award', name: 'Sports & Coaching', value: 'SPORTS_COACHING', description: 'Coaches turning discipline into confidence.', tone: 'orange' },
  { icon: 'heart', name: 'Volunteering & Social Services', value: 'VOLUNTEERING_SOCIAL_SERVICES', description: 'Civic action for shared community progress.', tone: 'green' },
  { icon: 'compass', name: 'Entrepreneurship', value: 'ENTREPRENEURSHIP', description: 'Founders, local ventures and social innovators.', tone: 'violet' },
  { icon: 'globe', name: 'Arts & Culture', value: 'ARTS_CULTURE', description: 'Creative practitioners sharing heritage and craft.', tone: 'cyan' },
];

export function CategorySection({ onNavigate }: CategorySectionProps) {
  return (
    <section className="section section--soft" id="categories">
      <div className="shell">
        <SectionHeading
          eyebrow="Explore by Domain"
          title="Discover capabilities across every field"
          description="From STEM tutoring and software engineering to athletic coaching and grassroots volunteering."
        />

        <div className="category-grid">
          {categoryCards.map((category) => (
            <button
              className="category-card"
              key={category.value}
              type="button"
              onClick={() => onNavigate(`/talents?category=${encodeURIComponent(category.value)}`)}
            >
              <span className={`category-card__icon category-card__icon--${category.tone}`}>
                <Icon name={category.icon} size={20} />
              </span>
              <span className="category-card__body">
                <b>{category.name}</b>
                <small>{category.description}</small>
              </span>
              <span className="category-card__arrow" aria-hidden="true">
                <Icon name="arrow" size={16} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
