(function (root, factory) {
  const events = factory();
  if (typeof module === 'object' && module.exports) module.exports = events;
  root.CAMPUSCONNECT_EVENTS = events;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return [
    {
      id: 'blossoms-2026',
      name: 'Blossoms - Annual Cultural Fest',
      category: 'Cultural',
      date: 'June 20, 2026',
      venue: 'Christ University BGR, Bengaluru',
      description: 'A cultural event with dance, music, theatre, and art competitions.',
      url: 'https://awesomeblossomsbgr.weebly.com/',
      image: 'https://awesomeblossomsbgr.weebly.com/uploads/1/1/5/1/115194109/published/dsc-0342_1.jpeg',
      fallback: 'linear-gradient(135deg,#7c3aed,#4c1d95)'
    },
    {
      id: 'hacksphere-2026',
      name: 'HackSphere 2026',
      category: 'Technical',
      date: 'July 5, 2026',
      venue: 'Techno International, West Bengal',
      description: 'A technical hackathon where students build and present practical solutions.',
      url: 'https://unstop.com/hackathons/hacksphere-techno-international-new-town-west-bengal-1685946',
      image: 'https://d8it4huxumps7.cloudfront.net/uploads/images/150x150/uploadedManual-6a042a8d16fde_hacksphere_logo_8k__1_.jpg?d=200x200',
      fallback: 'linear-gradient(135deg,#003d4d,#001a24)'
    },
    {
      id: 'rvca-sports-2026',
      name: 'RVCA Annual Sports Fest',
      category: 'Sports',
      date: 'July 12, 2026',
      venue: 'RV College of Architecture, Bengaluru',
      description: 'A college sports event with date, venue, and clear participation information.',
      url: 'https://rvca.edu.in/sports/annual_rvca_sports_fest/',
      image: 'https://rvca.edu.in/wp-content/uploads/2025/04/DSCF5727-768x432.jpg',
      fallback: 'linear-gradient(135deg,#ea580c,#991b1b)'
    }
  ];
});
