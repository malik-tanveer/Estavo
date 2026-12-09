export const helpContent = {
  metadata: {
    title: 'Help Center | ESTAVO by SOFOTONIC',
    description:
      'Find answers to common questions about ESTAVO, property management, account access, and the marketplace.',
  },
  hero: {
    eyebrow: 'ESTAVO HELP CENTER',
    title: 'How can we help you?',
    intro:
      'Search guides and answers about setting up your workspace, organizing buildings and rental units, tracking rent and expenses, and using the ESTAVO marketplace.',
    searchPlaceholder: 'Search questions (e.g. rent, tenant, listing, account, password)...',
  },
  sidebarTitle: 'Browse Topics',
  categories: [
    {
      id: 'getting-started',
      title: 'Getting Started',
      description: 'Learn what ESTAVO does and how to set up your account.',
      items: [
        {
          q: 'What is ESTAVO?',
          a: 'ESTAVO is a property management and real estate platform developed under SOFOTONIC to help property owners, landlords, and managers organize buildings, rental units, tenant records, rent tracking, and expenses in one place.',
        },
        {
          q: 'Who is ESTAVO designed for?',
          a: 'ESTAVO is built primarily for property owners, landlords, and property managers. It also supports real estate agents and visitors through property discovery and marketplace features.',
        },
        {
          q: 'How do I create an account?',
          a: 'Click Get Started to open the registration page and complete your account details. Once registered, you can sign in and access your workspace.',
        },
        {
          q: 'How do I access my workspace?',
          a: 'Sign in with your account and use the Workspace navigation link in the header or mobile menu to open your property management dashboard.',
        },
      ],
    },
    {
      id: 'property-management',
      title: 'Property Management',
      description: 'Organizing buildings, rental units, tenants, rent, and expenses.',
      items: [
        {
          q: 'Can I manage multiple properties?',
          a: 'Yes. ESTAVO is structured to help organize single properties as well as multi-property portfolios, depending on your account access and workflow.',
        },
        {
          q: 'Can I organize buildings and rental units?',
          a: 'Yes. You can structure buildings and break them down into individual rental units such as apartments, flats, shops, offices, or other spaces.',
        },
        {
          q: 'Can I maintain tenant records?',
          a: 'Yes. You can keep tenant information, lease details, and related rental records organized in your workspace so they are easy to find whenever needed.',
        },
        {
          q: 'Can I track rent payments and balances?',
          a: 'Yes. The rental management workflow helps you track rent records, payment statuses, and outstanding balances across your units.',
        },
        {
          q: 'Can I manage property expenses and maintenance?',
          a: 'Yes. You can log property-related expenses and keep maintenance or inspection notes organized alongside your portfolio.',
        },
      ],
    },
    {
      id: 'property-marketplace',
      title: 'Property Marketplace',
      description: 'Browsing listings, submitting properties, and moderation.',
      items: [
        {
          q: 'How can I explore properties?',
          a: 'Visit the Properties page to browse residential and commercial listings or filter by category such as Residential, Commercial, or Buildings.',
        },
        {
          q: 'How do I submit a property listing?',
          a: 'Sign in to your account and use the property listing workflow available inside your workspace to submit property details and images.',
        },
        {
          q: 'Why is my property listing not visible publicly?',
          a: 'Submitted listings may require review and approval before going live on the public marketplace. Check your listing status inside your account.',
        },
        {
          q: 'Are all properties verified by ESTAVO?',
          a: 'ESTAVO may review submitted listings through its moderation workflow, but publication does not independently guarantee legal ownership title, physical condition, or real-time availability. Users should always do their own due diligence.',
        },
      ],
    },
    {
      id: 'account-security',
      title: 'Account & Security',
      description: 'Profile updates, account recovery, and data protection.',
      items: [
        {
          q: 'How do I update my account information?',
          a: 'Open your Profile page from the account navigation to update your profile details and preferences.',
        },
        {
          q: 'What should I do if I cannot access my account?',
          a: 'Check your email/credentials on the Login page, use available account recovery options, or contact ESTAVO support via the Contact page.',
        },
        {
          q: 'How is my information protected?',
          a: 'ESTAVO uses Firebase services for authentication, database storage, and file handling along with standard security practices. Please review our Privacy Policy for full details.',
        },
      ],
    },
  ],
  ctaBanner: {
    kicker: 'Direct Assistance',
    title: 'Still need assistance?',
    description:
      'If your question is not answered here, reach out directly to the ESTAVO team through our Contact page.',
    buttonLabel: 'Contact Support',
    buttonHref: '/contact',
  },
};