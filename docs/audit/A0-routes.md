# A0 · Route inventory (generated from src/App.tsx at f6e3b0a1)

179 path routes (133 static, 40 dynamic, 6 redirects) plus 2 layout routes. All sit inside `PrelaunchGate`.
Shells: 10 top level, 31 `PublicSiteLayout`, 138 `AppShell`. `AppShell` shows public chrome when signed out only on
`/auth`, `/pricing`, `/books`, `/reset-password`, `/characters`, `/share/signs`; every other AppShell path sends signed-out
visitors to `/auth?next=`. Page-level privileged checks (admin, developer, investor, edition owner/share) are listed in
A0-baseline. Regenerate this table before removing or renaming any route; none may disappear without a redirect.

| Path | Kind | Shell | Renders | Flag |
|---|---|---|---|---|
| `/index` | redirect | top level (inside prelaunch gate) | Navigate |  |
| `/welcome` | static | top level (inside prelaunch gate) | BrandLanding |  |
| `/coming-soon` | static | top level (inside prelaunch gate) | PrelaunchLanding |  |
| `/demo` | static | top level (inside prelaunch gate) | Demo |  |
| `/about` | static | PublicSiteLayout | About |  |
| `/lp/:slug` | dynamic | PublicSiteLayout | LandingPage |  |
| `/learn` | static | PublicSiteLayout | Learn |  |
| `/forecast` | static | PublicSiteLayout | Forecast |  |
| `/accuracy` | static | PublicSiteLayout | AccuracyCheck |  |
| `/ephemeris` | static | PublicSiteLayout | Ephemeris |  |
| `/gift/:token` | dynamic | PublicSiteLayout | GiftClaim |  |
| `/learn/:slug` | dynamic | PublicSiteLayout | PublicArticle |  |
| `/blog` | redirect | PublicSiteLayout | Navigate |  |
| `/blog/learn/:slug` | dynamic | PublicSiteLayout | LegacyArticleRedirect |  |
| `/reading-room` | redirect | PublicSiteLayout | Navigate |  |
| `/reading-room/:slug` | dynamic | PublicSiteLayout | ReadingRoomArticle |  |
| `/community` | static | PublicSiteLayout | Community | flag community |
| `/community/guidelines` | static | PublicSiteLayout | CommunityGuidelines | flag community |
| `/community/:id` | dynamic | PublicSiteLayout | Community | flag community |
| `/astrobook` | static | PublicSiteLayout | AstroBookPublic |  |
| `/book-preview` | static | PublicSiteLayout | BookPreview |  |
| `/themes` | static | PublicSiteLayout | ThemesIndex |  |
| `/themes/:slug` | dynamic | PublicSiteLayout | ThemeDetail |  |
| `/faq` | static | PublicSiteLayout | FaqPage |  |
| `/privacy` | static | PublicSiteLayout | PrivacyPage |  |
| `/newsletter/confirm` | static | PublicSiteLayout | NewsletterConfirm |  |
| `/terms` | static | PublicSiteLayout | TermsPage |  |
| `/astrocomic` | static | PublicSiteLayout | AstroComic | flag astrocomic |
| `/astrocomic/print-issue-1` | static | PublicSiteLayout | ComicIssuePrint | flag astrocomic |
| `/store` | static | PublicSiteLayout | Store |  |
| `/shop` | redirect | PublicSiteLayout | Navigate |  |
| `/product/:handle` | dynamic | PublicSiteLayout | ProductDetail |  |
| `/academy` | redirect | PublicSiteLayout | Navigate |  |
| `/academy/:slug` | dynamic | PublicSiteLayout | AcademyLesson | flag academy |
| `/compatibility` | static | PublicSiteLayout | Compatibility | flag compatibility |
| `/brand-launch` | static | top level (inside prelaunch gate) | div |  |
| `/contents` | static | top level (inside prelaunch gate) | MasterbookContents |  |
| `/contents/:id` | dynamic | top level (inside prelaunch gate) | MasterbookContentsEntry |  |
| `/read` | static | top level (inside prelaunch gate) | PublicLibrary |  |
| `/read/document/:slug` | dynamic | top level (inside prelaunch gate) | PublicDocument |  |
| `/read/:id` | dynamic | top level (inside prelaunch gate) | PublicReader |  |
| `/` | static | AppShell | Home |  |
| `/explore` | static | AppShell | ExploreDiscover |  |
| `/personal-context` | static | AppShell | PersonalContext |  |
| `/content-center` | static | AppShell | ContentCenter |  |
| `/observation-log` | static | AppShell | ObservationLog |  |
| `/investigations` | static | AppShell | Investigations |  |
| `/investigations/:caseId` | dynamic | AppShell | CaseFilePage |  |
| `/museum` | static | AppShell | Museum |  |
| `/museum/:gallery` | dynamic | AppShell | MuseumGalleryPage |  |
| `/archive` | static | AppShell | ArchivePage |  |
| `/keepsakes` | static | AppShell | Keepsakes |  |
| `/observatory` | static | AppShell | Observatory |  |
| `/consult` | static | AppShell | ConsultDesk |  |
| `/dreams` | static | AppShell | Dreams |  |
| `/reading-history` | static | AppShell | ReadingHistory |  |
| `/workspaces` | static | AppShell | Workspaces |  |
| `/shared-with-me` | static | AppShell | SharedWithMe |  |
| `/wonderings` | static | AppShell | Wonderings |  |
| `/start` | static | AppShell | Onboarding |  |
| `/my-chart` | static | AppShell | MyChart |  |
| `/retrogood` | redirect | AppShell | Navigate |  |
| `/our-charts` | static | AppShell | OurCharts |  |
| `/siblings` | static | AppShell | Siblings |  |
| `/findings` | static | AppShell | Deductions |  |
| `/results` | static | AppShell | Results |  |
| `/my-readings` | static | AppShell | MyReadings |  |
| `/my-readings/topic/:slug` | dynamic | AppShell | MyTopicReading |  |
| `/my-astrobook` | static | AppShell | MyLibrary |  |
| `/auth` | static | AppShell | Auth |  |
| `/reset-password` | static | AppShell | ResetPassword |  |
| `/pricing` | static | AppShell | Pricing |  |
| `/credits` | static | AppShell | Credits |  |
| `/developer` | static | AppShell | Developer |  |
| `/developer/timeline` | static | AppShell | Developer |  |
| `/creator` | static | AppShell | CreatorDashboard |  |
| `/my-comic` | static | AppShell | MyComic | flag astrocomic |
| `/referrals` | static | AppShell | Referrals | flag referrals |
| `/checkout/return` | static | AppShell | CheckoutReturn |  |
| `/my-masterbook` | static | AppShell | MyMasterbook |  |
| `/books` | static | AppShell | Books |  |
| `/moon-calendar` | static | AppShell | MoonCalendar |  |
| `/characters` | static | AppShell | Characters |  |
| `/orders` | static | AppShell | Orders |  |
| `/dispatch` | static | AppShell | Dispatch |  |
| `/instructions` | static | AppShell | Instructions |  |
| `/birth-chart` | static | AppShell | BirthChart |  |
| `/chart-guide` | static | AppShell | ChartGuide |  |
| `/planets` | static | AppShell | Planets |  |
| `/planets/:key` | dynamic | AppShell | PlanetDetail |  |
| `/houses` | static | AppShell | Houses |  |
| `/houses/:num` | dynamic | AppShell | HouseDetail |  |
| `/aspects` | static | AppShell | AspectsPage |  |
| `/timeline` | static | AppShell | TimelinePage |  |
| `/retrogrades` | static | AppShell | Retrogrades |  |
| `/purpose` | static | AppShell | Purpose |  |
| `/feng-shui` | static | AppShell | FengShui |  |
| `/compendium` | static | AppShell | Compendium |  |
| `/star-map` | static | AppShell | StarMap |  |
| `/profection` | static | AppShell | Profection |  |
| `/solar-return` | static | AppShell | CalculationWorkbench |  |
| `/bazi` | static | AppShell | CalculationWorkbench |  |
| `/chart-dynamics` | static | AppShell | CalculationWorkbench |  |
| `/numerology` | static | AppShell | Numerology |  |
| `/transits` | static | AppShell | Transits |  |
| `/chinese` | static | AppShell | Chinese |  |
| `/verify` | static | AppShell | Verify |  |
| `/other-systems` | static | AppShell | OtherSystemsDashboard |  |
| `/other-systems/:slug` | dynamic | AppShell | OtherSystemDetail |  |
| `/volume-2` | static | AppShell | Volume2 |  |
| `/data-quality` | static | AppShell | DataQuality |  |
| `/masterbook` | static | AppShell | Masterbook |  |
| `/masterbook/index` | static | AppShell | MasterbookSources |  |
| `/masterbook/upload` | static | AppShell | MyUploads |  |
| `/admin` | static | AppShell | Admin |  |
| `/dashboard` | static | AppShell | Dashboard |  |
| `/masterbook/u/:id` | dynamic | AppShell | UploadedDoc |  |
| `/masterbook/pdf/:id` | dynamic | AppShell | PdfViewer |  |
| `/feng-shui/flying-stars` | static | AppShell | FlyingStars |  |
| `/feng-shui/bagua` | static | AppShell | Bagua |  |
| `/chart-calculator` | static | AppShell | ChartCalculator |  |
| `/share/signs` | static | AppShell | SharedSigns |  |
| `/reading` | static | AppShell | Reading |  |
| `/bagua-reading` | static | AppShell | BaguaReading |  |
| `/relationships` | static | AppShell | Relationships |  |
| `/relationships/:id/reading` | dynamic | AppShell | RelationshipReading |  |
| `/relationships/:id/timeline` | dynamic | AppShell | RelationshipTimeline |  |
| `/relationships/:id` | dynamic | AppShell | RelationshipDetail |  |
| `/chart-elements` | static | AppShell | ChartElements |  |
| `/masterbook/bagua-wheel` | static | AppShell | BaguaWheelPage |  |
| `/masterbook/:id` | dynamic | AppShell | MasterbookChapter |  |
| `/april` | static | AppShell | AprilEdition |  |
| `/shane` | static | AppShell | ShaneEdition |  |
| `/shane/:id` | dynamic | AppShell | ShaneEdition |  |
| `/zac` | static | AppShell | ZacEdition |  |
| `/zac/workbook` | static | AppShell | ZacWorkbook |  |
| `/zac/:id` | dynamic | AppShell | ZacEdition |  |
| `/official-astrobook` | static | AppShell | OfficialAstroBook |  |
| `/official-astrobook/comic/:edition` | dynamic | AppShell | OfficialComic |  |
| `/official-astrobook/illustrated` | static | AppShell | OfficialIllustrated |  |
| `/official-astrobook/showcase/:edition` | dynamic | AppShell | OfficialShowcase |  |
| `/investors` | static | AppShell | Investors |  |
| `/podcasts` | static | AppShell | Podcasts |  |
| `/sources` | static | AppShell | Sources |  |
| `/sources/read/:id` | dynamic | AppShell | SourceReader |  |
| `/ask` | static | AppShell | Ask |  |
| `/chat` | static | AppShell | Chat |  |
| `/chat/:id` | dynamic | AppShell | Chat |  |
| `/shared` | static | AppShell | SharedSpace |  |
| `/shared/april` | static | AppShell | OpenSharedSpace |  |
| `/shared/zac` | static | AppShell | OpenSharedSpace |  |
| `/shared/conversations` | static | AppShell | SharedSpace |  |
| `/shared/chat/:id` | dynamic | AppShell | SharedSpace |  |
| `/shared/posts` | static | AppShell | SharedSpace |  |
| `/shared/wonderings` | static | AppShell | SharedSpace |  |
| `/shared/reading` | static | AppShell | SharedSpace |  |
| `/shared/media` | static | AppShell | SharedSpace |  |
| `/shared/recommendations` | static | AppShell | SharedSpace |  |
| `/create` | static | AppShell | CreatePage |  |
| `/workbook` | static | AppShell | WorkbookHome |  |
| `/workbook/module/:slug` | dynamic | AppShell | WorkbookModulePage |  |
| `/workbook/check-in` | static | AppShell | WorkbookCheckIn |  |
| `/workbook/reframe` | static | AppShell | WorkbookReframe |  |
| `/workbook/journal` | static | AppShell | WorkbookJournal |  |
| `/workbook/companion` | static | AppShell | Companion |  |
| `/counselors` | static | AppShell | CounselorsIndex |  |
| `/counselors/:key` | dynamic | AppShell | CounselorProfile |  |
| `/counselors/:key/sessions/:sessionId` | dynamic | AppShell | CounselorSession |  |
| `/workbook/companion/:sessionId` | dynamic | AppShell | Companion |  |
| `/workbook/social-integration` | static | AppShell | SocialIntegration |  |
| `/workbook/social-integration/:sessionId` | dynamic | AppShell | SocialIntegration |  |
| `/p/:id` | dynamic | AppShell | CustomPageView |  |
| `/shared/notes` | static | AppShell | SharedSpace |  |
| `/shared/later` | static | AppShell | SharedSpace |  |
| `/shared/accounts` | static | AppShell | SharedSpace |  |
| `/topics` | static | AppShell | TopicsIndex |  |
| `/guides/:slug` | dynamic | AppShell | Guide |  |
| `/topics/:slug` | dynamic | AppShell | Topic |  |
| `*` | dynamic | AppShell | NotFound |  |