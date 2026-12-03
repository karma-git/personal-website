interface CompanyArt {
  industry: string;
  website: string;
  color: string;
  lines: string[];
}

export const companyArt: Partial<Record<string, CompanyArt>> = {
  Exness: {
    color: '#ffde02',
    website: 'https://www.exness.com/',
    industry: 'Fintech · Online trading',
    lines: [
      '##### #   # #   # ##### ##### #####',
      '#      # #  ##  # #     #     #',
      '####    #   # # # ####  ##### #####',
      '#      # #  #  ## #         #     #',
      '##### #   # #   # ##### ##### #####',
    ],
  },
  Nexters: {
    color: '#f2a6ff',
    website: 'https://www.nexters.com/',
    industry: 'Game studio · Mobile games',
    lines: [
      '#   # ##### #   # ##### ##### ####  #####',
      '##  # #      # #    #   #     #   # #',
      '# # # ####    #     #   ####  ####  #####',
      '#  ## #      # #    #   #     #  #      #',
      '#   # ##### #   #   #   ##### #   # #####',
    ],
  },
  IntellectoKids: {
    color: '#b8ccff',
    website: 'https://intellectokids.com/',
    industry: 'EdTech · Learning apps for kids',
    lines: [
      '##### #   #',
      '  #   #  #',
      '  #   ###',
      '  #   #  #',
      '##### #   #  IntellectoKids',
    ],
  },
  Gcore: {
    color: '#ffad83',
    website: 'https://gcore.com/',
    industry: 'Cloud & edge infrastructure',
    lines: [
      ' ####  ####  ###  ####  #####',
      '#     #     #   # #   # #',
      '#  ## #     #   # ####  ####',
      '#   # #     #   # #  #  #',
      ' ###   ####  ###  #   # #####',
    ],
  },
  'OZ.by': {
    color: '#9ae9d2',
    website: 'https://oz.by/',
    industry: 'Retail · E-commerce',
    lines: [
      ' ###  #####',
      '#   #    #',
      '#   #   #',
      '#   #  #',
      ' ###  ##### .by',
    ],
  },
};
