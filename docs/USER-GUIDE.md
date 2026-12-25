# tlloancy Stories — User guide

*Version 1.0.0*

tlloancy Stories shows full-screen stories on your site, like the ones on social networks, but hosted entirely on WordPress. Visitors tap a bubble or a card; the story plays slide by slide.

## Create a story

1. Go to **Stories → Add story**.
2. Type a title. It appears under the bubble and at the top of the viewer.
3. The first slide is ready. Click **Upload** or **Media Library** and pick one or more images or videos. Each file becomes its own slide, in the order you selected them.
4. Click **Text only** for a slide without media: write the text, then choose a background and text color in the **Styles** tab of the slide settings.
5. Click below the last slide (or use **+**) to add another slide. Drag slides or use the arrows in the block toolbar to reorder them.
6. Publish. Use the **Date** setting to schedule the story for later.

The bubble uses the **bubble image** set in the sidebar. Without one, it uses the first image of the story, then the color of the first text slide.

## Slide settings

Select a slide to see its settings in the sidebar.

* **Display time (seconds)**: how long an image or text slide stays on screen, from 2 to 30 seconds. Videos play to the end, up to 60 seconds.
* **Focus point**: the part of the image that stays visible when it is cropped to a tall phone screen.
* **Cover image** (videos): shown while the video loads.
* **Button**: a text and a link. The button appears once both are filled. **Open in a new tab** applies to the site.
* The short text is typed directly on the slide.

The block toolbar has **Replace** (pick other media) and **Remove media**.

## Expiry

The **Expiry** panel in the story sidebar sets when the story leaves the site:

* **Never**
* **24 hours**, **48 hours** or **7 days after publishing**. The countdown starts at the publish date, so a draft keeps its full duration.
* **On a date**: pick the day and time.

An ended story stays in **Stories → All stories**. The **Leaves the site** column shows its date. Change the expiry and update the story to show it again.

## Groups

Groups let each page show its own stories, for example *Home*, *Menu*, *Events*.

1. Create them under **Stories → Groups**, or directly in the story sidebar.
2. Tick one or more groups in each story.
3. In the Story bar block, choose the group to show.

The **Order** of stories follows the *Order* field of each story (smaller numbers first), then the newest.

## Show the stories

### Block themes

Insert the **Story bar** block:

* in a page, to show stories on that page only;
* in a template part (for example the header), from **Appearance → Editor**, to show them on every page that uses it.

Block settings:

* **Group**: all stories, or one group.
* **Maximum number of stories**: 1 to 50.
* **Style**: round bubbles or portrait cards.
* **Bubble size / Card size**.
* **Show titles**: turn off for a bar with images only. Titles stay available to screen readers.
* **Ring**: the color around stories not watched yet. Without a choice, it follows the theme's primary color.
* Toolbar: align left or center.

### Classic themes and page builders

Paste the shortcode in a page, a widget or a builder text module:

```
[tlloancy_stories group="home" layout="circles" size="72" limit="12" titles="yes" justify="left"]
```

| Attribute | Values |
| --- | --- |
| `group` | slug of a group, empty for all stories |
| `layout` | `circles` or `cards` |
| `size` | 48 to 128 (pixels) |
| `limit` | 1 to 50 |
| `titles` | `yes` or `no` |
| `justify` | `left` or `center` |

## The viewer

| Action | Touch | Mouse / keyboard |
| --- | --- | --- |
| Next slide | tap the right two thirds | click, → |
| Previous slide | tap the left third | click, ← |
| Pause | press and hold, or the pause button | pause button, Space |
| Next / previous story | swipe left / right | — |
| Close | swipe down, back button | ×, Escape |

* Stories watched in this browser get a grey ring. A story turns colored again after you update it.
* **Share** opens the phone's share menu, or copies a link that opens the story directly.
* Videos start muted. The sound button is remembered for the visit.
* With *reduce motion* turned on in the system settings, each story waits for the visitor to press play.

## Good to know

* Best image size: 1080 × 1920 pixels (9:16).
* Best video format: MP4 (H.264), short clips.
* The bar's stylesheet and script load only on pages that show stories.
* Nothing is sent to an outside service. The list of watched stories stays in the visitor's browser.
* Removing the plugin keeps stories and groups in the database.
