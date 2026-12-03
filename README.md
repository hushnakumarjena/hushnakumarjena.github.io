# Hushna Kumar Jena — personal academic website

Live at **https://hushnakumarjena.github.io**.

A small multi-page site built with plain HTML, CSS and a little JavaScript. There is no build step: edit a file, commit, and GitHub Pages publishes it.

## Structure

```
index.html  about.html  research.html  maths.html  writing.html  resources.html
404.html            shown by GitHub Pages for missing pages
style.css           all styling (colours and fonts are variables at the top)
site.js             mobile menu + loads math rendering on pages that contain math
themes/             the four research-theme pages
notes/              individual notes and articles
lab/                interactive neuron model (index.html + neuron.js)
images/             SVG illustrations and the favicon
sitemap.xml  robots.txt
```

## Editing content

- **Homepage, About, Research, Maths, Writing, Resources:** edit the matching `.html` file. Change only the text between tags and leave the tags themselves intact.
- **Theme pages:** `themes/*.html`. A list item with `class="soon"` shows a "Planned" tag and is not a link. When the note exists, replace it with a normal `<li><h3><a href="../notes/your-note.html">Title</a></h3><p>Description</p></li>`.
- **Colours and fonts:** change the variables in the `:root` block at the top of `style.css`.

## Adding a note

1. Copy an existing file in `notes/` (for example `notes/dynamical-systems.html`) to a new name such as `notes/new-topic.html`.
2. Change the `<title>`, the description, the heading, and the article text.
3. Link to it from `maths.html`, `writing.html`, and the relevant theme page. From inside `notes/`, links to root pages use `../` (for example `../maths.html`).
4. Add the new page to `sitemap.xml`.

### Writing math

Write inline math as `\( ... \)` and display math as `\[ ... \]`. `site.js` loads MathJax automatically on any page that contains math, so pages without math stay light.

## Images

Card images are 16:8 and banners are 16:5; SVGs scale to any size. If you add a JPG, PNG or WebP, around 1200 × 600 px works well. Use images you made or are allowed to publish. On pages inside `themes/`, `notes/` or `lab/`, image paths start with `../`.

The homepage hero background is set in `style.css` at the `.hero` rule (`images/hero.svg`).

## Previewing locally

From the repository folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## GitHub Pages settings

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select your main branch and the `/(root)` folder.
