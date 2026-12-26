import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { MenuExplorer } from '../components/MenuExplorer';

export const MenuPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Full Dining Menu</span>
          <h1 className="display-title">Explore ARABEiQ Selections</h1>
          <p className="section-desc" style={{ maxWidth: 680 }}>
            Browse all eight Arabian and Indo-Arabic categories with live search, vegetarian filters, availability indicators, and detailed dish views. All currently seeded prices are editable sample placeholders marked unverified until confirmed by the restaurant owner.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <MenuExplorer
            initialCategory={initialCategory}
            onCategoryChange={(slug) => {
              if (slug === 'all') {
                searchParams.delete('category');
                setSearchParams(searchParams, { replace: true });
              } else {
                setSearchParams({ category: slug }, { replace: true });
              }
            }}
          />
        </div>
      </section>
    </div>
  );
};
