/* data.js: all site content in one place.
   Entries marked sample: true are PLACEHOLDERS. Replace them with real creators, case studies and testimonials
   before launch. The build prints a warning while any sample: true entries remain. */
window.RIVAH = {
  instagram: "https://www.instagram.com/rivahstudios.in",
  clients: ["Nova Skincare", "Kaya Apparel", "Pulse Fitness", "Orbit Tech", "Maple Cafe", "Studio Nine", "Verve Audio", "Anaya Jewels"],
  services: [
    { icon: "✦", title: "Social Media Management", text: "We plan, create, and manage content that builds your brand voice, grows engagement, and connects you with the right audience across all major platforms." },
    { icon: "↗", title: "Instagram Growth", text: "Strategy that compounds every week" },
    { icon: "▶", title: "Video Editing", text: "Reels and long form that hold attention" },
    { icon: "◆", title: "Brand Identity", text: "Logo, voice and visual system" },
    { icon: "✎", title: "Graphic Design", text: "Posts, decks and campaign assets" },
    { icon: "◉", title: "Content Creation", text: "Shoots, scripts and storytelling" },
    { icon: "▣", title: "YouTube Management", text: "Channel strategy and publishing" },
    { icon: "◈", title: "Thumbnail Design", text: "Click-worthy, on-brand thumbnails" },
    { icon: "★", title: "Personal Branding", text: "A presence people remember" }
  ],
  tints: ["#2C7DA0", "#61A5C2", "#014F86", "#468FAF"],
  process: [
    { title: "Discovery", text: "Goals, audience, audit" },
    { title: "Strategy", text: "Plan, pillars, calendar" },
    { title: "Production", text: "Shoot, edit, design" },
    { title: "Execution", text: "Publish and engage" },
    { title: "Optimization", text: "Measure and improve" }
  ],
  /* Featured partners shown at the top of "Creators we grow". Edit text here. "instagram" adds the Instagram button. */
 
featured: [
  {
    id: "gov",
    image: "assets/featured/gov.webp",
    name: "Government & Institutional Media Management",
    industry: "Government PR, Strategic Communication & Large-Scale Media Production",
    role: "",
    summary: "We manage large-scale media production and strategic public communication for government institutions, covering government initiatives, active programs, public services and institutional activities.",
    challenge: "",
    approachIntro: "Our approach combines high-volume content production, creative storytelling, diverse visual formats and strategic PR to increase public awareness, engagement and digital visibility.",
    approach: [],
    statsTitle: "Our scope and growth targets",
    stats: [
      { v: "450+", l: "Videos produced every month" },
      { v: "10M", l: "Targeted views in Month 1" },
      { v: "20M", l: "Targeted views in Month 2" },
      { v: "50K", l: "Targeted followers on each social media platform by Month 5" }
    ],
    note: "End-to-end media production and digital communication.",
    instagram: ""
  },
  {
    id: "cyber",
    image: "assets/featured/sai-barkkat.webp", ////
    name: "Sai Barkkat (@saibarkkat)",
    industry: "Astrology & Spiritual Guidance",
    role: "Personal Branding & Organic Content Growth · 4 months",
    summary: "Rivah Studios handled personal branding, content strategy, professional shoots, and video production to build Sai Barkkat's digital presence and audience engagement.",
    challenge: "",
    approachTitle: "What we did",
    approachIntro: "Rivah Studios handled personal branding, content strategy, professional shoots, and video production to build Sai Barkkat's digital presence and audience engagement.",
    approach: [],
    statsTitle: "Highlights",
    stats: [
      { v: "2,300+", l: "Followers, grown from 0" },
      { v: "1.5M+", l: "People reached organically in 4 months" }
    ],
    resultsTitle: "Results",
    results: [
      "Grew from 0 to 2,300+ followers.",
      "Reached 1.5M+ people organically in 4 months.",
      "Generated multiple consultation inquiries.",
      "Attracted collaboration invitations and brand opportunities."
    ],
    note: "",
    instagram: "https://www.instagram.com/saibarkkat"
  },
  {
    id: "nyaay",
    image: "assets/featured/nyaay.webp",
    name: "Nyay Official",
    industry: "Personal Brand | Nagpur",
    role: "Personal Branding & Organic Content Strategy",
    summary: "Build a recognizable personal brand in Nagpur and establish public awareness of the client's identity, expertise, and work.",
    challengeTitle: "Objective",
    challenge: "Build a recognizable personal brand in Nagpur and establish public awareness of the client's identity, expertise, and work.",
    approachTitle: "Our strategy",
    approachIntro: "We adopted the Kumar's Method of viral content creation and curated content around the client's personality, expertise, and audience interests.",
    approach: [],
    statsTitle: "Highlights",
    stats: [
      { v: "1 lakh", l: "Approx. organic reach within the first four videos" },
      { v: "Video 1", l: "Went viral" }
    ],
    resultsTitle: "Results",
    results: [
      "The very first video went viral, generating approximately 1 lakh organic reach within the first four videos, helping the client gain visibility and recognition across Nagpur."
    ],
    note: "",
    instagram: "https://www.instagram.com/thenyayofficial"
  },
  {
    id: "uday",
     image: "assets/featured/uday-land.webp",////
    name: "Uday Land Developers",
    industry: "Real Estate & Land Development",
    role: "Real Estate Media Production & Performance Marketing",
    summary: "Create premium real estate visuals that attract potential buyers, build project appeal, and generate sales enquiries.",
    challengeTitle: "Objective",
    challenge: "Create premium real estate visuals that attract potential buyers, build project appeal, and generate sales enquiries.",
    approachTitle: "Our approach",
    approachIntro: "We handled the media production, creating high-quality, visually compelling property creatives, followed by strategic paid advertising campaigns to convert audience attention into genuine buyer enquiries.",
    approach: [],
    statsTitle: "Campaign results",
    stats: [
      { v: "₹25,000", l: "Ad investment" },
      { v: "₹65 Lakh", l: "Property sales generated" },
      { v: "260x", l: "ROAS" },
      { v: "28+", l: "Leads generated" },
      { v: "25,900%", l: "Revenue-to-ad-spend return" }
    ],
    note: "Campaign highlight: ₹65 lakh in property sales generated through just ₹25,000 in ad spend, powered by strategic media production and performance marketing.",
    instagram: ""
  },
  {
    id: "shiv-kailasa",
    image: "assets/featured/shiv-kailasa.webp",
    name: "Shiv Kailasa MIHAN",
    industry: "Real Estate & Property Development",
    role: "Performance Marketing, Lead Generation & Sales",
    summary: "Research-driven marketing, conversion-focused website development and targeted advertising to generate qualified property leads and drive sales.",
    challengeTitle: "Objective",
    challenge: "Generate qualified property enquiries and convert targeted advertising into measurable real estate sales.",
    approachTitle: "What We Did",
    approachIntro: "Rivah Studios conducted demographic and purchasing-power research, developed a conversion-focused website and lead forms, created ad-specific creatives, and executed targeted campaigns to generate qualified leads and support the sales process.",
    approach: [
      "Conducted demographic and purchasing-power research.",
      "Developed a conversion-focused website and lead forms.",
      "Created ad-specific advertising creatives.",
      "Executed targeted performance marketing campaigns.",
      "Focused on qualified lead generation and sales conversion."
    ],
    statsTitle: "Campaign Results",
    stats: [
      { v: "₹1.5 Cr+", l: "Property sales generated" },
      { v: "₹20,000", l: "Advertising spend" }
    ],
    resultsTitle: "Our Impact",
    results: [
      "Generated ₹1.5 Crore+ in property sales.",
      "Achieved these sales with just ₹20,000 in advertising spend.",
      "Generated targeted leads through research-driven campaigns."
    ],
    note: "Rivah's Impact: Turning strategic creatives and targeted advertising into measurable real estate sales.",
    instagram: "https://www.instagram.com/shivkailasa.mihan/"
  },
  {
    id: "blue-sparrow",
    image: "assets/featured/blue-sparrow.webp",////
    image: "assets/featured/blue-sparrow.webp",
    name: "Blue Sparrow Properties",
    industry: "Real Estate & Property Development",
    role: "Creative Media, Performance Marketing & Website Development",
    summary: "We combined professional video production, sales-driven content, strategic advertising and complete website development to strengthen property marketing and generate business growth.",
    challengeTitle: "Objective",
    challenge: "Build a strong digital presence for property marketing, generate enquiries and turn creative campaigns into measurable sales.",
    approachTitle: "What We Did",
    approachIntro: "Rivah Studios handled professional video production, sales-driven content creation, advertising creatives, ad campaign management, and complete website development.",
    approach: [
      "Produced professional property videos.",
      "Created sales-driven content and advertising creatives.",
      "Managed targeted advertising campaigns.",
      "Developed a complete website for the property brand.",
      "Combined creative storytelling with performance marketing."
    ],
    statsTitle: "Campaign Results",
    stats: [
      { v: "₹50 Lakh+", l: "Sales generated" },
      { v: "₹10,000", l: "Advertising spend" }
    ],
    resultsTitle: "Our Impact",
    results: [
      "Generated ₹50 Lakh+ in sales.",
      "Achieved these results with just ₹10,000 in advertising spend.",
      "Sales and enquiries continue to grow."
    ],
    note: "Rivah's Impact: Combining creative storytelling, strategic advertising, and digital infrastructure to turn property marketing into measurable business growth.",
    instagram: "https://www.instagram.com/thenest.bluesparrowproperties/"
  },
  {
    id: "art",
    image: "assets/featured/art-interiorz.webp",
    name: "Art Interiorz",
    industry: "Interior Design & Architecture | Nagpur",
    role: "Digital Growth Partner",
    summary: "We took charge of their complete digital presence, focusing on organic growth, consistent communication and search visibility.",
    challenge: "Art Interiorz struggled with inconsistent execution from previous agencies and an Instagram audience largely built through inorganic growth, resulting in limited meaningful engagement.",
    approachIntro: "We took charge of their complete digital presence, focusing on organic growth, consistent communication and search visibility.",
    approach: [
      "Managed content shoots and updates across 85+ project sites.",
      "Developed organic content and audience distribution strategies.",
      "Managed social media, reels and regular project updates.",
      "Developed their website and implemented SEO.",
      "Strengthened visibility across Google, local search and AI-powered discovery platforms."
    ],
    statsTitle: "",
    stats: [
      { v: "85+", l: "Project sites covered" }
    ],
    note: "",
    instagram: "https://www.instagram.com/artinteriorz"
  }
],


  /* Reels. For each one: "instagram" is the full reel link. "video" = short preview WITH sound (the visitor can turn it on),
      "poster" = cover image, both in assets/reels/. "ratio" is "9/16" for vertical or "16/9" for horizontal videos.
     "likes" and "views" are optional (leave them out to hide). */
  reels: [
    { title: "Nyay Official", client: "Nyay Official", ratio: "9/16", video: "assets/reels/nyaay.mp4", poster: "assets/reels/nyaay.jpg", instagram: "https://www.instagram.com/reel/DaDMVPlv2PX/" },
    { title: "The Mangaluru Kitchen", client: "The Mangaluru Kitchen", ratio: "16/9", video: "assets/reels/mangaluru-kitchen.mp4", poster: "assets/reels/mangaluru-kitchen.jpg", instagram: "https://www.instagram.com/reel/DTE0mZyD2LD/" },
    { title: "Skylight", client: "Skylight", ratio: "16/9", video: "assets/reels/skylight.mp4", poster: "assets/reels/skylight.jpg", instagram: "https://www.instagram.com/reel/DTW84tdCBuL/" },
    /*   add new*/  
    { title: "Art-interiorz", client: "Client name", ratio: "9/16", video: "assets/reels/art-interiorz.mp4", poster: "assets/reels/art-interiorz.jpg", instagram: "https://www.instagram.com/reel/Dd6ep59TIC5/?jplx=MW5sNW50ZWw3cTB5cg==" },
    { title: "shiv-kailasa", client: "Client name", ratio: "9/16", video: "assets/reels/shiv-kailasa.mp4", poster: "assets/reels/shiv-kailasa.jpg", instagram: "https://www.instagram.com/reel/DeWP2PvyLr4/?hvrq=Mm5odjZlNnJnYjMx" },
    { title: "The Nest", client: "Client name", ratio: "9/16", video: "assets/reels/the-nest.mp4", poster: "assets/reels/the-nest.jpg", instagram: "https://www.instagram.com/reel/DfMJFBOOWUs/?jplx=MWU4eTlkYjJvcGJpbQ==" },
    { title: "Design-edge", client: "Client name", ratio: "9/16", video: "assets/reels/design-edge.mp4", poster: "assets/reels/design-edge.jpg",  }

  ],
  /* FAQ. Review every answer so it matches how you really work (pricing, timelines, reporting, contracts).
     "for" can be: all, small, big, creator. */
  faq: [
    { q: "What does Rivah Studios do?", a: "We help brands and creators grow online with strategic digital marketing, social media management, content and video, branding, websites and SEO, all built to drive real results.", for: ["all"] },
    { q: "Who do you work with?", a: "Premium and big businesses, growing brands, and businesses that need a complete brand setup. We shape the plan to your goals.", for: ["all"] },
    { q: "How do we get started?", a: "Message us on WhatsApp or send the form on the contact page. We start with a short conversation about your goals, then suggest a plan you can say yes or no to.", for: ["all"] },
    { q: "How much does it cost?", a: "It depends on what you need and how often, so there is no one fixed price. Tell us your goal and budget and we will suggest a plan that fits, and you decide.", for: ["all"] },
    { q: "Do you guarantee followers or sales?", a: "No, and be careful of anyone who does. What we commit to is a clear plan, good quality work, steady publishing and honest numbers on what is working.", for: ["all"] },
    { q: "How long until I see results?", a: "Early signs such as better engagement and reach often show within a few weeks. Bigger results build over months, because good marketing compounds. We tell you what to expect for your case.", for: ["all"] },
    { q: "Will I have a say in the content?", a: "Yes. You approve the plan and the content before it goes live, and we adjust based on your feedback.", for: ["all"] },
    { q: "I have a small business and a small budget. Can you still help?", a: "Yes. We can start with the essentials, such as one or two channels, consistent posting and a clear brand look, and grow the plan as your business grows.", for: ["small"] },
    { q: "I do not have a brand, photos or videos yet. Is that a problem?", a: "Not at all. We can start with brand basics, such as logo, colors and tone, and create the photos, videos and posts for you.", for: ["small"] },
    { q: "Do I need a website, or is Instagram enough?", a: "For many small businesses, Instagram with WhatsApp is enough to start. A website adds trust and helps people find you on Google. We will tell you honestly what makes sense for your stage.", for: ["small"] },
    { q: "Can you manage everything so I can focus on my business?", a: "Yes. We plan, create, post and track the results. You just approve, and we handle the rest of the routine work.", for: ["small", "creator"] },
    { q: "Can you handle a larger brand with several channels?", a: "Yes. For larger businesses we work as a dedicated team across social media, content, campaigns and digital marketing, with a clear approval flow so nothing slows down.", for: ["big"] },
    { q: "Can you work with our in-house marketing team?", a: "Yes. We can lead the work or support your team, with a shared calendar and clear roles so everyone knows who does what.", for: ["big"] },
    { q: "How do you measure and report results?", a: "We agree on the goals first, such as reach, engagement or leads, and then share regular reports against them, so you can see what the work is doing for the business.", for: ["big"] },
    { q: "Do you sign contracts or NDAs?", a: "Yes, for larger projects we are happy to work under a written agreement and keep your information confidential.", for: ["big"] },
    { q: "I am a creator, not a business. Can you help?", a: "Yes. We help creators with content planning, video editing, thumbnails and personal branding so they can grow steadily and spend more time creating.", for: ["creator"] },
    { q: "Do you use shortcuts like buying followers?", a: "No. We grow accounts with real content and real audiences. Bought followers hurt reach and trust, so we do not use them.", for: ["all"] }
  ],
  testimonials: [
    { sample: true, name: "Aanya Verma", role: "Lifestyle creator", rating: 5, quote: "They gave my content a clear direction. I finally know what to post and why." },
    { sample: true, name: "Kabir Mehta", role: "Fitness creator", rating: 5, quote: "The editing alone changed how people watch my videos. Communication was quick and honest." },
    { sample: true, name: "Nova Skincare", role: "Founder", rating: 5, quote: "A calm, organised team. Our feed looks like a real brand now, and the numbers followed." }
  ]
};