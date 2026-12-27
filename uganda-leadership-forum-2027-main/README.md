# Uganda Leadership Forum 2027

Build a single-page, mobile-first pre-registration website for the "Uganda Leadership Forum 2027" by Students For Liberty Africa (@africansfl). Goal: attract young people to pre-register. Make it bold, premium and energetic.

THEME (dark, inspired by a Students For Liberty Africa poster)
- Colours: background #050505, text white, muted #b9c0b4, card #0f130f, line #2b3322, gold #f7c515 (primary accent), deep green #0b4a3d, lime #8ab32a.
- Fonts (Google Fonts): Oswald 500/600/700 uppercase for headings, buttons, labels, countdown; Open Sans for body.
- Patterns: (1) a faint gold (#f7c515 at ~16% opacity) topographic contour-line SVG background behind the "why" and registration sections; (2) a decorative strip of tapered gold and lime-green bars (like fanned exclamation marks, on translucent deep green) down the right edge of the hero (faded on mobile) and a thin repeating diagonal gold/lime stripe band on deep green along the hero's bottom edge.
- Buttons: gold bg, near-black Oswald uppercase text, hard white offset shadow (6px 6px 0 #fff); on hover lift and shadow turns lime.

SECTIONS
1. Hero (min-height ~92vh): full-bleed auto-rotating photo slideshow (crossfade 1.4s, slow Ken Burns zoom, change every ~5s, clickable dash indicators bottom-right) with a dark gradient overlay (black left to deep green right). Top bar: Students For Liberty round logo (white circle badge) + "STUDENTS FOR LIBERTY / A FREER FUTURE" wordmark, and a gold outlined "Pre-register" pill link. Content: gold "PRE-REGISTRATION OPEN" tag; huge Oswald title "UGANDA" in white and "LEADERSHIP FORUM" in gold beneath; a white-to-gold split bar; subtitle "Africa Unlocked: Liberty, Leadership and Opportunity"; two label blocks: white block "📅 20 March 2027" and gold block "📍 Venue to be announced" plus a chip "🎓 University students & young leaders"; CTA "Secure my spot" (scrolls to form); live countdown (Days/Hours/Mins/Secs) to 20 March 2027 09:00 EAT (+03:00) in dark boxes with gold numbers.
2. "Why you should be there" (dark green gradient + topo pattern): eyebrow "Why you should be there"; heading "Young Africa is not waiting. It's leading."; paragraph: "A campus-based forum where students, entrepreneurs and activists explore how freedom, responsible leadership and open opportunity can build a more prosperous Africa." Four cards (scroll-reveal, hover lift, gold top-right accent): Think freely (engage with the principles of liberty and sharpen critical thinking on challenges facing your community); Lead boldly (practical leadership and advocacy sessions that turn ideas into action); Connect widely (meet fellow young leaders and the Students For Liberty network across Africa); Grow your future (discover opportunities in the SFL movement, from programs to Local Coordinator roles).
3. Registration (black + topo): two columns (stack on mobile). Left: heading "Save your seat.", short lead "Pre-register in under a minute. We'll email you the venue, programme and next steps as soon as they are confirmed.", and a 3:2 photo reel (crossfading photos, green offset shadow, caption "Moments from the East Africa Regional Conference"). Right: form card (dark card, gold 8px top border, green offset shadow) titled "Pre-registration", "All fields are required." Fields: First name, Last name (side by side), Email, Phone number (side by side), Country (a native dropdown of ALL countries in the world, Uganda preselected), City, University or organisation. Inline validation on blur and submit (names >=2 chars, valid email, phone >=7 digits, others required), gold focus ring, button "Pre-register now →". On success hide the form and show a big gold "YOU'RE IN!" with "Thank you, {first name}!" and "Pre-registration received. Watch your inbox for venue and programme details. Share the forum with a friend!"; remember success in localStorage.
4. Footer: logo, "Uganda Leadership Forum 2027 · Students For Liberty Africa · @africansfl".

BACKEND
Enable the Lovable Cloud/Supabase database and save each submission into a `registrations` table (first_name, last_name, email, phone, country, city, organisation, created_at). Allow anonymous INSERT only (RLS: public insert, no public select) so the owner can view the list in the backend. Prevent duplicate emails (unique, case-insensitive) and show a friendly message if the email is already registered. Also add a small admin-only view is NOT needed.

QUALITY
Fully responsive, accessible labels, respects prefers-reduced-motion, smooth scrolling, safe-area padding for phones. Add a placeholder array of photo slots (src paths in /public/photos/1.jpg … 11.jpg) and the logo at /public/logo.png so I can drop my own images in; until then use tasteful dark gradient placeholders.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/01ada153-cad7-4934-aef6-ef6b575f999a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
