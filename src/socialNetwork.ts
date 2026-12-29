export type SocialNetworkSite = {
  login: string;
  label: string;
  url: string;
  repositoryUrl: string;
  avatarUrl?: string;
  badgeUsername?: string | null;
};

export const NETWORK_SITES: SocialNetworkSite[] = [
  { login: 'ADALIGO', label: 'ADALIGO', url: 'https://adaligo.github.io/', repositoryUrl: 'https://github.com/ADALIGO/ADALIGO.github.io' },
  { login: 'ADAMGHALIOUAHBI', label: 'Adam Ghaliouahbi', url: 'https://adamghaliouahbi.github.io/', repositoryUrl: 'https://github.com/ADAMGHALIOUAHBI/AdamGhaliOuahbi.github.io' },
  { login: 'brandysocialsae', label: 'Brandy Socials', url: 'https://brandysocialsae.github.io/', repositoryUrl: 'https://github.com/brandysocialsae/brandysocialsae.github.io' },
  { login: 'KhadijaChahmoud', label: 'Khadija Chahmoud', url: 'https://khadijachahmoud.github.io/', repositoryUrl: 'https://github.com/KhadijaChahmoud/KhadijaChahmoud.github.io' },
  { login: 'KhadijaDaughter', label: 'Khadija Daughter', url: 'https://khadijadaughter.github.io/', repositoryUrl: 'https://github.com/KhadijaDaughter/KhadijaDaughter.github.io' },
  { login: 'khadijaSon', label: 'Khadija Son', url: 'https://khadijason.github.io/', repositoryUrl: 'https://github.com/khadijaSon/KhadijaSon.github.io' },
  { login: 'Marociasong', label: 'Marocia Song', url: 'https://marociasong.github.io/', repositoryUrl: 'https://github.com/Marociasong/Marociasong.github.io' },
  { login: 'NoaOuahbi', label: 'Noa Ouahbi', url: 'https://noaouahbi.github.io/', repositoryUrl: 'https://github.com/NoaOuahbi/NoaOuahbi.github.io' },
  { login: 'simoouahbi', label: 'Simoouahbi', url: 'https://simoouahbi.github.io/', repositoryUrl: 'https://github.com/simoouahbi/simoouahbi.github.io' },
  { login: 'simoouahbiGHALINOA', label: 'Simoouahbi GHALINOA', url: 'https://simoouahbighalinoa.github.io/', repositoryUrl: 'https://github.com/simoouahbiGHALINOA/simoouahbiGHALINOA.github.io' },
  { login: 'ECOSYSTEM-0661619230', label: 'ECOSYSTEM-0661619230', url: 'https://ecosystem-0661619230.github.io/', repositoryUrl: 'https://github.com/ECOSYSTEM-0661619230/ECOSYSTEM-0661619230.github.io' },
];

export const TRUSTED_FRIEND_SITES: SocialNetworkSite[] = [
  ...NETWORK_SITES,
  {
    login: '0661619230',
    label: '0661619230',
    url: 'https://0661619230.github.io/',
    repositoryUrl: 'https://github.com/simoouahbiGHALINOA/0661619230.github.io',
    avatarUrl: 'https://github.com/simoouahbiGHALINOA.png?size=160',
    badgeUsername: null,
  },
];
