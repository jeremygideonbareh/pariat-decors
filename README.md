# Pariat Decors

Static portfolio and inquiry site for Pariat Decors, Shillong. Open `index.html` directly in a browser. Project pages and inquiry links work from the folder and from a static host. The browser uses local copies of the fonts, GSAP and Lenis.

Edit page templates, project details and media metadata in `build.mjs`. Run `node build.mjs` from this directory to regenerate the site. Styles and motion live in `assets/site.css` and `assets/site.js`. The generated pages use relative links so GitHub Pages can serve the site under its repository path.

Home uses a self-contained CSS logo opening. The opening and scroll animation are on by default at the normal site URL. The Home motion control remembers a visitor’s choice to turn motion off. Turning it on again clears that choice.

Every event photo comes from a post published by Pariat Decors. The engagement sequence and enlarged photos are from [Pratik and Shalini’s engagement](https://www.instagram.com/pariatdecors/p/DfTwQQlCYl5/). The site also features [the Jowai wedding welcome](https://www.instagram.com/pariatdecors/reel/DHiTJbSpezS/) and [an engagement backdrop](https://www.instagram.com/pariatdecors/p/De42g2lS3IH/). The NIT Meghalaya and Oak stories retain their source links as text records.

The SVG in `assets/media/pariat-decors-logo.svg` recreates the studio’s public profile logo. The opening animates the leaves, script and descriptor separately. The homepage gallery links vertical desktop scrolling to horizontal project travel when its contents fit the viewport. Touch visitors can swipe or use the arrows. The featured photographs open in a keyboard-accessible viewer.

Pages list the source of each featured event. Inquiry links open the published phone number or Instagram profile. [Business listing](https://www.google.com/travel/hotels/entity/CgsIgKGsjYq1hb2EARAB)

The package includes GSAP and ScrollTrigger 3.15.1 under GreenSock’s Standard License, and Lenis 1.3.30 under the MIT license. The Lenis notice is in `assets/vendor/`, and font notices are in `assets/fonts/`. [GSAP license](https://gsap.com/standard-license)
