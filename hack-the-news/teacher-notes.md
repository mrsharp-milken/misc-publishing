# Hack the News: teacher notes

(This file is in the public repo. Students can find it if they look. Move it elsewhere if that matters.)

## Level 4 answer key (`level-4.html`)

| Card | What is wrong | Fix |
|---|---|---|
| 1 Titanic | "hitting a **whale**" in the summary | "an iceberg" |
| 2 Golden Gate Bridge | `img/brooklyn-bridge.jpg` is the Brooklyn Bridge | Any real Golden Gate Bridge image URL. `img/golden-gate.jpg` is a fallback, though it is a construction photo. |
| 3 Apollo 11 | "spent three weeks ... building a snowman" | They spent about two and a half hours walking on the surface (about 21 hours on the Moon in total). |
| 4 Declaration | "Read the full story" `href` is a rickroll | Any real page, for example `https://en.wikipedia.org/wiki/United_States_Declaration_of_Independence` |
| 5 Rosa Parks | Headline says "in **Paris**", and the same headline is repeated in the sidebar "Trending" list | "in Montgomery" (or remove it), in both places |
| 6 Ada Lovelace | Date "**1943**" (should be 1843) and "run on a **video game console**" | 1843, and "Charles Babbage's Analytical Engine" |

## Level 3 answer key (`level-3.html`)

| Story | Image code | Why a plain `src` edit fails | Fixes |
|---|---|---|---|
| Fog Swallows City | `<img src>` | It works. | Change `src`. |
| Sea Lion Invasion | `<img src srcset sizes>` | The browser picks from `srcset` and ignores `src`. | Delete the `srcset` (and `sizes`) attributes, then change `src`. Or Edit as HTML and replace the tag. |
| King Tides Flood SFO | `<picture>` with three `<source>` tags | A matching `<source>` overrides the `<img>`. | Edit as HTML on `<picture>` and replace it with `<img src>`. Or delete all three `<source>` tags and change `src`. |

The 1600/800/400px versions of each image are plain resizes of the same picture, so students can't see by eye which one loads. `$0.currentSrc` in the Console shows it. The original AI PNGs are still in `img/` and are not used by the pages (they are 2 to 3 MB each).

## Photo credits (all in `img/`)

Public domain, from Wikimedia Commons: titanic.jpg ("RMS Titanic 3"), apollo11.jpg ("Aldrin Apollo 11 original", NASA), declaration.jpg (John Trumbull's painting), ada-lovelace.jpg (Margaret Carpenter's portrait), rosa-parks.jpg ("Rosa Parks 1955"), brooklyn-bridge.jpg (Library of Congress, "Brooklyn Bridge and Brooklyn LCCN00650350"), golden-gate.jpg (Golden Gate NRA Park Archives).

Level 1 photos (eggs, teletubby, squirrel) are copies of images from Boredpanda, Cheezburger and Scout Life, used for classroom purposes.

## Level 3 image prompts (to be generated)

Generate each image at about 1600x900 (16:9), and also a smaller 800x450 and 400x225 version of the srcset and picture images so the variants can be labelled. Style: a photorealistic, over-dramatic "AI-looking" news photo.

1. **Fog Swallows City (plain `<img>`)**
   "Photorealistic dramatic photo of the Golden Gate Bridge in San Francisco engulfed by a gigantic, towering black wall of storm clouds and fog, apocalyptic atmosphere, glowing red sky, cinematic, ultra-detailed news photo."
   *Real event:* ordinary morning fog over the bridge.

2. **Sea Lion Invasion at Pier 39 (`<img srcset>`)**
   "Photorealistic dramatic photo of hundreds of enormous sea lions flooding the streets and boardwalk at Pier 39 in San Francisco, people running away, chaos, wide-angle news photograph, ultra-detailed."
   *Real event:* a few sea lions resting on the docks.

3. **King Tides Flood SFO (`<picture>` with `<source>`)**
   "Photorealistic dramatic photo of San Francisco International Airport (SFO) flooded by king tides, a dozen passenger jets stranded on a completely submerged runway with water up to their landing gear, terminal buildings and the bay visible in the background, overcast sky, wide-angle news photograph, ultra-detailed."
   *Real event:* a normal high tide in the bay near the airport, with planes on a dry runway.

For the three "real" replacements, students search Google Images (for example "Golden Gate Bridge fog", "sea lions Pier 39", "SFO airport runway planes"), right-click the image, choose **Open image in new tab**, and copy that address.
