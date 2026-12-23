const groups: [string, string, [string, string?][]][] = [
  [
    "The problem",
    "Where the leads go missing",
    [
      [
        "Looks great but doesn’t convert",
        "Visitors need a clear next step. We trace the path from a first visit to a call or booking.",
      ],
      [
        "Invisible on Google and AI search",
        "We check which services and locations appear in search results and where competitors show up instead.",
      ],
      [
        "Running ads but not getting leads",
        "We check the targeting, landing page and follow-up to find where clicks stop turning into enquiries.",
      ],
    ],
  ],
  [
    "What we do",
    "The website and the search come first",
    [
      [
        "Web development & landing pages",
        "Quick-loading pages built around the actions your customers take.",
      ],
      [
        "AI & traditional SEO",
        "Help Google and AI assistants understand your services and who they’re for.",
      ],
      [
        "LLM SEO",
        "Make the facts about your business clear and consistent across the web.",
      ],
      [
        "Something bigger",
        "Online stores, custom tools and websites for multiple locations.",
      ],
      [
        "Google Ads",
        "Search and Shopping campaigns for customers who are ready to buy.",
      ],
      [
        "Meta Ads",
        "Facebook and Instagram campaigns that turn conversations into leads.",
      ],
    ],
  ],
  [
    "Why Position Xero",
    "Why businesses work with us",
    [
      [
        "Measured in leads and revenue",
        "See the cost of each lead and the revenue your campaigns generate.",
      ],
      [
        "No lock-in contracts",
        "Month-to-month agreements keep the focus on results.",
      ],
      [
        "Full transparency",
        "See every rand spent and the reasons behind each decision.",
      ],
    ],
  ],
  [
    "Our process",
    "Up and running in 3 steps",
    [
      [
        "Say hello on WhatsApp",
        "Tell us about your business and the customers you want to reach.",
      ],
      [
        "Your plan, in writing",
        "Review the work, price and timeline before anything starts.",
      ],
      [
        "Live, then looked after",
        "Once your site launches, we look after updates, reporting and changes.",
      ],
    ],
  ],
  [
    "Industries",
    "Industries we serve",
    [
      ["Service businesses & trades"],
      ["Healthcare practices"],
      ["Online stores"],
      ["Industrial & engineering"],
    ],
  ],
  [
    "Markets",
    "Where we work",
    [
      [
        "SEO, South Africa",
        "Local search for South African service businesses.",
      ],
      [
        "Web developers, South Africa",
        "Hand-built websites with hosting and ongoing support.",
      ],
      [
        "Click-to-WhatsApp ads",
        "Give customers a direct route from an ad to a conversation.",
      ],
      [
        "Pretoria & Centurion",
        "Websites for businesses in Pretoria and Centurion.",
      ],
      [
        "Johannesburg & East Rand",
        "Local search and web development across Gauteng.",
      ],
      [
        "AI SEO, South Africa",
        "Help customers find accurate answers about your services.",
      ],
    ],
  ],
  [
    "From the blog",
    "Latest posts",
    [
      [
        "Visitors but no enquiries? Where to look",
        "Start on your phone. Check how fast the page loads and how easy it is to make an enquiry.",
      ],
      [
        "What a website costs in South Africa",
        "Compare the upfront build price with monthly hosting, support and updates.",
      ],
      [
        "What is AI SEO? A plain guide",
        "How AI assistants choose sources when answering questions about local businesses.",
      ],
    ],
  ],
];
export default function Details() {
  return (
    <>
      <div className="details">
        <section id="about">
          <small>Who you’re working with</small>
          <h2>Founder-led, with open-book reporting</h2>
          <div className="stats">
            {["100%", "24h", "0", "7 days"].map((n, i) => (
              <div key={n}>
                <b>{n}</b>
                {
                  [
                    "Open-book reporting on every rand",
                    "To reply to every enquiry",
                    "Long-term contracts required",
                    "To a live package site, once we have your details",
                  ][i]
                }
              </div>
            ))}
          </div>
          <div className="bio">
            <div>
              <strong>PX</strong>
              <small>
                Ronnie James Botes &amp; Keegan Shane Haumann · Co-founders
              </small>
            </div>
            <div>
              <p>
                Ronnie James Botes and Keegan Shane Haumann founded Position
                Xero and still run it. You work directly with the people
                responsible for your site, your campaigns and your reports.
              </p>
              <p>
                Our work with <a href="#cognexa">Cognexa</a> informs how we
                build for AI search. We plan for the questions people ask about
                your business from the start.
              </p>
              <blockquote>
                Every step is written down before you sign. See what happens in{" "}
                <a href="#method">your first 90 days ↗</a>
              </blockquote>
              <a className="pill" href="#contact">
                Work with us ↗
              </a>
            </div>
          </div>
        </section>
        {groups.map(([label, title, cards], i) => (
          <section
            key={title}
            id={
              [
                "problem",
                "offer",
                "why",
                "process",
                "industries",
                "markets",
                "blog",
              ][i]
            }
          >
            <small>{label}</small>
            <h2>{title}</h2>
            <div className="cards">
              {cards.map(([name, copy], j) => (
                <article key={name}>
                  {(i === 0 || i === 3) && <small>0{j + 1}</small>}
                  <h3>{name}</h3>
                  {copy && <p>{copy}</p>}
                  {[1, 5].includes(i) && (
                    <a
                      href={
                        [
                          "#services",
                          "#position",
                          "#cognexa",
                          "#contact",
                          "#calculator",
                          "#contact",
                        ][j]
                      }
                    >
                      Explore ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <footer id="contact">
        <div>
          <h2>
            Your free website,
            <br />
            built in code.
          </h2>
          <p>
            We build it free, then from R499 a month to host it and look after
            it. Bigger projects are priced on your brief.
          </p>
          <a className="pill" href="https://www.positionxero.com/packages">
            See the packages
          </a>
          <p>
            <a href="https://www.positionxero.com/">Contact Position Xero ↗</a>
          </p>
        </div>
        <svg viewBox="0 0 450 100" aria-label="XERO" role="img">
          <path
            fill="white"
            fillRule="evenodd"
            d="M0 0H40L58 27 76 0H115L78 50 115 100H76L58 74 40 100H0L37 50ZM122 0H220V25H152V38H202V62H152V75H220V100H122ZM232 0H330V63H302L332 100H293L265 63H262V100H232ZM262 25V38H301V25ZM342 0H450V100H342ZM371 25V75H421V25Z"
          />
        </svg>
        <nav>
          {["Home", "Work", "About", "Services", "Markets", "Blog"].map(
            (t, i) => (
              <a
                key={t}
                href={
                  "#" +
                  ["top", "proof", "about", "services", "markets", "blog"][i]
                }
              >
                {t}
              </a>
            ),
          )}
        </nav>
        <small>© Position Xero · Centurion, Gauteng · South Africa</small>
      </footer>
    </>
  );
}
