export const TEAM_MEMBERS = [
  {
    id: 't1',
    name: 'Faheem Karim',
    role: 'Project Creator',
    bio: 'Created RentLink, a rental housing platform connecting tenants and property owners across Gilgit-Baltistan.',
    location: 'Gilgit-Baltistan',
  },
];

export const PARTNERS = [
  { id: 'pa1', name: 'Gilgit-Baltistan Students Union', type: 'Community', detail: 'Campus outreach for verified student accommodation in Gilgit and Skardu.' },
  { id: 'pa2', name: 'Hunza Tourism Association', type: 'Organization', detail: 'Seasonal apartment and guest-house listings for visiting professionals.' },
  { id: 'pa3', name: 'Karakoram Estate Agents Forum', type: 'Partners', detail: 'Shared verification standards for agents operating across GB.' },
  { id: 'pa4', name: 'Women Engineers Pakistan – GB Chapter', type: 'Community', detail: 'Safe housing guidance and reviews from women in the workplace.' },
  { id: 'pa5', name: 'Skardu Chamber of Commerce', type: 'Organization', detail: 'Commercial and office listings for local businesses.' },
  { id: 'pa6', name: 'GB Skills Development Programme', type: 'Partners', detail: 'Accommodation support for trainees placed in other districts.' },
];

/**
 * Static content service: team members and partner organisations.
 */
const contentService = {
  async team() {
    return TEAM_MEMBERS.map((m) => ({ ...m }));
  },

  async partners() {
    return PARTNERS.map((p) => ({ ...p }));
  },

  async story() {
    return { publishedAt: '2026-01-15', author: 'Faheem Karim' };
  },
};

export default contentService;
