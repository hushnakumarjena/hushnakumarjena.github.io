# Hushna Kumar Jena — personal academic website

Live at **https://hushnakumarjena.github.io**.

A small static site: plain HTML, CSS and a little JavaScript. There is no build step. Edit a file, commit, and GitHub Pages publishes it.

## Structure

```
index.html  about.html  research.html
themes/        the four research-interest pages
notes/         longer notes (linked from themes/physics.html)
404.html       shown by GitHub Pages for missing pages
style.css      all styling (colours and fonts are variables at the top)
site.js        mobile menu; loads math rendering on any page that contains math
images/        SVG illustrations and the favicon
               (the notes carry their figures as inline SVG, styled by the fig-* classes in style.css)
sitemap.xml  robots.txt
```

## Editing

- Change only the text between tags and leave the tags themselves intact.
- Colours and fonts: the variables in the `:root` block at the top of `style.css`.
- Each page repeats the same header and footer, so if you add a page, copy an existing one and add it to the navigation on every page and to `sitemap.xml`.

## Notes pages

A note is a normal page whose body is `<article class="article">`. Useful building blocks, all styled in `style.css`: `.toc` (contents box), `.note` (callout, with `.warn` variant), `.axioms` (numbered boxes), `.figure` (inline SVG plus caption), `.table-wrap` + `.data-table` (wide tables) and `.refs` (reference list). To add one, copy an existing note, link it from the relevant theme page, and add it to `sitemap.xml`.

## Math

Write inline math as `\( ... \)` and display math as `\[ ... \]`. `site.js` loads MathJax on any page that contains either, and skips it on pages without math.

## Earlier versions

A set of starter notes and an interactive neuron demo were removed from the site. They are still in the git history (commit `64af761`) if you ever want them back.

## Previewing locally

From the repository folder run `python3 -m http.server 8000`, then open http://localhost:8000.

## GitHub Pages settings

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and the `/(root)` folder.
