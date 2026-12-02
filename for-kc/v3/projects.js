/* The words shown in the project popup on /for-kc/v3/.
   Edit the text here; nothing else needs to change.

   campaigns: the numbered gallery (01 to 08), in order. The popup's
              Previous / Next buttons step through this list.
   others:    any other film that should show details in its popup.

   Each project:
     watch    the Vimeo link (this is how the page matches a film to its words)
     title    the project name
     client   who it was for
     role     KC's role
     text     the description (one or two short paragraphs, as a list)
     facts    optional extra rows, shown as label + text
     tag      optional small label above the title (defaults to "Campaign 01" etc.)
     results  optional metrics, shown as big number tiles. Leave it out until KC
              has real numbers; nothing shows when it's missing. Example:
                results: [["Views", "2.4M"], ["New donors", "18,000"], ["Sales lift", "+32%"]]

   TODO before publishing: confirm each film credit ("Producer / Director") with KC. */
window.KC_PROJECTS = {
  campaigns: [
    {
      watch: "https://vimeo.com/354113974",
      title: "Giving Manifesto",
      client: "TOMS",
      role: "Producer / Director",
      text: ["A TOMS brand film about why giving matters. It puts the company’s social mission front and center and asks what a footwear brand can do with the reach it has."]
    },
    {
      watch: "https://vimeo.com/508261807",
      title: "Why It Works",
      client: "Madefor",
      role: "Producer / Director",
      text: ["An explainer film for Madefor, a program that helps people build healthier habits through small, repeatable actions. The film introduces the thinking behind the program and makes its approach easy to picture in everyday life."]
    },
    {
      watch: "https://vimeo.com/136686992",
      title: "Every Mother Counts",
      client: "TOMS",
      role: "Producer / Director",
      text: ["A film for TOMS and Every Mother Counts, the maternal health nonprofit founded by Christy Turlington Burns. The partnership included a limited-edition bag collection that drew attention to the need for safe pregnancy and childbirth care."]
    },
    {
      watch: "https://vimeo.com/866610422",
      title: "Magic Bus",
      client: "TOMS",
      role: "Producer / Director",
      text: ["A film about TOMS’ partnership with Magic Bus, an organization working with children and young people experiencing poverty in India. Magic Bus reports that TOMS donated 1.5 million pairs of shoes over seven years of the partnership."]
    },
    {
      watch: "https://vimeo.com/430135095",
      title: "Every Little Color",
      client: "Ants Ants Ants",
      role: "Producer / Director",
      text: ["A playful music video that started with a favorite band. The kids made a video for “Every Little Color,” a song by Ants Ants Ants, putting their own spin on music they already loved."]
    },
    {
      watch: "https://vimeo.com/257223094",
      title: "Clare V.",
      client: "TOMS × Clare V.",
      role: "Producer / Director",
      text: ["A launch film for a footwear capsule from two Los Angeles brands. The collection brought Clare V.’s French-inspired style and signature leopard print to classic TOMS silhouettes and benefited LA’s Downtown Women’s Center."]
    },
    {
      watch: "https://vimeo.com/322411122",
      title: "Stand For Tomorrow",
      client: "TOMS",
      role: "Producer / Director",
      text: ["A TOMS campaign film that invited customers to take a stand with their purchases. The broader campaign highlighted causes including access to clean water and women’s rights."]
    },
    {
      watch: "https://vimeo.com/256491859",
      title: "The Venice Collection",
      client: "TOMS",
      role: "Producer / Director",
      text: ["A product launch film introducing the Venice Collection from TOMS. The film gives the footwear collection a dedicated introduction and lets viewers discover the range in motion."]
    }
  ],

  others: [
    {
      watch: "https://vimeo.com/85489219",
      tag: "Featured",
      title: "Camp TOMS",
      client: "TOMS",
      role: "Producer, director, editor, and the main characters",
      facts: [["The challenge", "Make a video at the CEO’s personal request, with no budget, no cast, and the whole thing kept secret."]],
      text: ["One of KC’s favorite pieces."]
    },
    {
      watch: "https://vimeo.com/146186425",
      tag: "Product",
      title: "Step Into The Kitchen",
      client: "SideChef",
      role: "Producer",
      text: ["A launch video for the SideChef app. KC produced it: bringing collaborators together and finding the spaces for the shoot."]
    },
    {
      watch: "https://vimeo.com/232832117",
      tag: "Silly Stuff",
      title: "Animal Act",
      text: []
    },
    {
      watch: "https://vimeo.com/174456782",
      tag: "Silly Stuff",
      title: "Shoe Box Office",
      text: []
    }
  ]
};
