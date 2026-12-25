=== tlloancy Stories ===

Contributors: tlloancy
Donate link: https://donorbox.org/wordpress-plugins
Tags: stories, highlights, block, full screen, video
Requires at least: 6.6
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Story bubbles and portrait cards hosted on your own site. Build each story from slide blocks and play it in a light full-screen viewer.

== Description ==

tlloancy Stories adds full-screen stories to any WordPress site: today's menu, new arrivals, an event, opening hours. Everything stays on your site. Images and videos come from your media library; there is no external service, no account to connect and no tracking.

**How it works**

* **Stories → Add story.** A story is a series of slides. Each slide is a block: an image, a video, or a short text on a colored background.
* Add several images or videos at once: each file becomes its own slide, in order.
* Every slide can have a short text and a button with a link (for example *See the menu* or *Discover*).
* Choose how long each image or text stays on screen. Videos play to the end, up to 60 seconds.
* Pick a **focus point** so the important part of an image stays visible on tall phone screens.
* Choose when a story **leaves the site**: never, 24 hours, 48 hours or 7 days after publishing, or on a set date. Scheduling uses the normal WordPress publish date.
* Sort stories into **groups** (Home, Menu, Events…) to show different stories on different pages.

**On the site**

* Insert the **Story bar** block in a page, a template or a template part (header, front page…) from the Site Editor.
* Two styles: **round bubbles** with a colored ring, or **portrait cards**. Size, titles, alignment and ring color are adjustable. The ring follows your theme's primary color unless you pick one.
* A tap opens the full-screen viewer:
  * tap the left third to go back, anywhere else to go forward;
  * press and hold to pause, swipe left or right to change story, swipe down to close;
  * arrow keys, Space to pause, Escape to close;
  * the phone's back button closes the viewer instead of leaving the page.
* Stories already watched get a grey ring in this browser. A story turns colored again when you update it.
* **Share** copies a link that opens the story directly (`#story-123` at the end of the page address).

**Light and accessible**

* The bar's stylesheet and the viewer script (plain JavaScript, no jQuery, no library) load only on pages that show stories.
* The first bubbles load right away for a fast first paint; the others load as visitors scroll.
* Full-size images and videos load only when a story opens, plus the next slide in advance.
* The viewer is a native dialog: keyboard focus stays inside and returns to the bubble on close.
* A visible pause button on every slide. With *reduce motion* turned on in the system settings, stories wait for the visitor to press play.
* Videos start muted (as browsers require) and remember the sound choice for the visit.

**Classic themes and page builders**

Use the shortcode wherever blocks are not available:

`[tlloancy_stories group="home" layout="circles" size="72" limit="12" titles="yes" justify="left"]`

All attributes are optional. `layout` is `circles` or `cards`; `justify` is `left` or `center`.

**Privacy**

The plugin stores nothing about visitors on the server. The list of watched stories and the sound choice stay in the visitor's browser (local storage and session storage); no cookie is set.

== Installation ==

1. Install and activate the plugin.
2. Go to **Stories → Add story**, give it a title, add slides and publish.
3. Optional: under **Stories → Groups**, create groups and tick one in the story's sidebar.
4. Edit a page or a template and insert the **Story bar** block.

== Frequently Asked Questions ==

= Where do I add the bar on a block theme? =

Anywhere blocks go. To show it on every page, open **Appearance → Editor**, edit the header template part and insert the **Story bar** block. To show it on one page only, add it to that page.

= What image size should I use? =

Portrait images in 9:16 (for example 1080 × 1920) fill the screen. Other shapes are cropped; set the focus point in the slide settings to keep the subject visible.

= Which video formats work? =

MP4 (H.264) plays everywhere. WebM works in most browsers. Keep stories short: the viewer stops a video after 60 seconds.

= What happens when a story expires? =

It disappears from every story bar. It stays in **Stories** with the date it left the site, so you can change the date and update it to bring it back. If your site uses a page cache, the viewer also hides expired stories from cached pages.

= Why does a published story not show up? =

A story appears once it is published and has at least one slide with an image, a video or a text. Check its group if the bar is set to show one group, and its expiry date in the story sidebar.

= Can visitors see a story's own page? =

No. Stories only exist inside the bar and the viewer. They have no public address and are not in search results or sitemaps.

= Is anything deleted when I remove the plugin? =

No. Stories, groups and media stay in the database, so reinstalling brings everything back. Delete the stories from **Stories → All stories** first if you want them gone.

== Screenshots ==

1. Round bubbles and portrait cards on a block theme.
2. The full-screen viewer with progress bars, caption and button.
3. A story in the editor: each slide is a block, with display time, focus point and button settings.
4. The Expiry panel in the story sidebar.

== Changelog ==

= 1.0.0 =
* First release: stories built from slide blocks (image, video or text), several files at once, captions, buttons, focus point, display time.
* Story bar block with round bubbles or portrait cards, groups, size, titles, alignment and ring color.
* Full-screen viewer in plain JavaScript: tap, hold, swipe, keyboard, back button, watched state, share link, reduced motion support.
* Expiry after 24 hours, 48 hours, 7 days or on a date.
* Shortcode for classic themes and page builders.

== Upgrade Notice ==

= 1.0.0 =
First release.
