# Pariat Decors

Open `index.html` to preview the site. All 15 pages use relative paths, with local fonts and photographs. No build or package installation is required.

## Gallery and events

The gallery has 31 still images and 7 reel covers from the public [Pariat Decors profile](https://www.instagram.com/pariatdecors/), including shared posts. The image viewer links to each source. The original photographers for the two larger sets are [Chandan Bora Photography](https://www.instagram.com/chandanboraphotography/p/De__rb6ATSB/) and [Christopher Pathaw](https://www.instagram.com/christopher_pathaw/p/DfOu6laEvdl/), whose post also credits Erison Warjri. The Oak and Velvet Sky Booth contributed reel covers. Photo ownership stays with the respective creators.

The event index is at `work/index.html` and the gallery is at `gallery/index.html`. Edit the photo order, credits and event references in `gallery.json`, then run `node build.mjs`. Use a regular WebP and a matching `-sm.webp` preview in `assets/gallery/` for each entry. The gallery script and styles are in `gallery.js` and `gallery.css`.

## Motion

The floral opening plays by default on each page load. Section links and history navigation replay a shorter version. A tap, Escape or Tab skips the opening. While scrolling, each section draws its own details and visitors keep control of the scroll position. The footer switch remembers a visitor’s motion preference. Full motion starts on desktop and mobile, including devices that request reduced motion. Only an explicit opt-out in the site footer disables it.

The entrance timing and navigation events are in `site.js`. The curtain, seal and section styling are in `motion.css`. The scroll progress for individual elements is in `scroll.js`. The footer switch can also restore motion.

`cinema.js` and `cinema.css` control the garden-to-engagement opening, service changes, print fan, page headings and closing sequence. The opening uses five photographs from the Pratik and Shalini set. The page uses local copies of GSAP 3.13.0 with ScrollTrigger and Lenis 1.3.11 in `vendor/`. Lenis handles wheel smoothing and touch scrolling stays native. The GSAP files retain their licence notices. Lenis includes its MIT licence.

On the homepage, the five prints in Selected events move across the page as you scroll. Drag sideways, use the arrow buttons or press the arrow keys to browse them. Home and End reach the first and last photographs. When motion is switched off, the same photographs appear in a grid. The closing sequence combines two details and a wide view of the same engagement.

`prints.js` and `prints.css` handle the event reel and the interactive surfaces on project and gallery photographs. They share the scroll clock and inherit the existing Cormorant and Manrope fonts. The prints fill their parent with up to 6px of lift on hover. The four `--pp-` properties control the horizontal and vertical tilt, light and press. Adjust the reel dimensions with `--ev-w`, `--ev-h` and `--ev-gap`. There are no additional runtime dependencies.

## Publishing

Upload the contents of this folder to a static web host, keeping the folders together. For the existing GitHub Pages site, place them in the publishing directory of the pariat-decors repository. The home, work, services, about, inquiry and individual project paths match the previous site.

Use HTTPS for clipboard sharing and a consistent browser storage origin across pages. A direct file preview can have different storage or clipboard permissions in some browsers. Test the telephone and Instagram links before launch.

## Enquiries and privacy

Visitors can mark favourites in Work and include those projects in a message. Favourites and saved drafts stay in the visitor's browser. The enquiry builder supports copying and downloading text. Visitors send the message themselves on Instagram or call the studio. There is no server, tracking script or automatic submission.

## Visual credits and editing

- The project photographs come from [Pariat Decors](https://www.instagram.com/pariatdecors/) and [the earlier website](https://jeremygideonbareh.github.io/pariat-decors/). Original post and venue links are on the relevant project pages.
- The floral crop comes from [the engagement post](https://www.instagram.com/pariatdecors/p/De42g2lS3IH/). The reel covers come from [the Jowai wedding](https://www.instagram.com/pariatdecors/reel/DHiTJbSpezS/) and [The Oak](https://www.instagram.com/theoak_shillong_/reel/DgkTugBSHb3/).
- The garden aisle and lantern dinner in `assets/garden.webp` and `assets/dinner.webp` are AI-generated design concepts. They are separate from the project archive. Replace them with wide photographs of your own for an entirely documentary presentation.
- The site uses an original PD monogram and line drawing alongside the studio’s original wordmark in the footer. Cormorant and Manrope licenses are in `fonts/`.
- Edit the templates in `build.mjs` and the flower in `assets/flower.svg`, then run `node build.mjs` to regenerate all HTML files. The shared layout is in `style.css`. The sound, saved projects, filters and enquiry builder are in `site.js`. The audio is generated on demand and starts only after a visitor turns it on.
- The GitHub repository retains the original asset URLs for compatibility with older links.
