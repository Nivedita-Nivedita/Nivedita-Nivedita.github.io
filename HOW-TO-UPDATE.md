# How to update the website

The site is built with **Jekyll**, which GitHub Pages runs on its own every time you push.
Each page shares one header, menu and footer, and the long lists (talks, papers, conferences, ...)
live in plain text files in the `_data` folder. To add a talk, you add a few lines to one file.

## Where everything is

| To change...                                   | Edit this file                         |
|------------------------------------------------|----------------------------------------|
| Talks                                          | `_data/talks.yml`                      |
| Papers                                         | `_data/publications.yml`               |
| "In preparation" papers                        | `_data/in_preparation.yml`             |
| Conferences & workshops                        | `_data/conferences.yml`                |
| Teaching                                       | `_data/teaching.yml`                   |
| Undergrad+ project cards                       | `_data/undergrad.yml`                  |
| Scholarships / Podcasts / YouTube / Reading    | `_data/scholarships.yml`, `_data/podcasts.yml`, `_data/videos.yml`, `_data/reading.yml` |
| Home page bio                                  | `index.html` (the text between `capture bio` and `endcapture`) |
| Research text, Journey, Other Stuff, intros    | the page's own file, e.g. `research.html`, `beyondresearch.html` |
| Quote at the bottom of a page                  | the `quote:` lines at the top of that page's file |
| Email, LinkedIn, Instagram, CV file            | `_config.yml`                          |
| Menu (labels and order)                        | `_data/navigation.yml`                 |
| Header, footer, Contact box (every page)       | `_includes/header.html`, `_includes/footer.html` |
| Colours, fonts, spacing                        | `assets/css/style.css`                 |
| Your CV                                        | replace `assets/files/CV_Nivedita.pdf` |

Every `_data` file starts with a short note on its fields.

## Common tasks

**Add a talk.** In `_data/talks.yml`, paste this under the right year, at the top:

```yaml
    - title: My New Talk
      date: March 2027
      where: "[Seminar Name](https://seminar-link), University of Somewhere"
      links:
        Slides: assets/files/talks/2027-03-my-new-talk-slides.pdf
```

Put the slides PDF in `assets/files/talks/`. If there are no slides, leave out the two `links` lines.

**Add a paper.** In `_data/publications.yml`, paste this under the right heading:

```yaml
    - title: Paper Title
      details: With [André Henriques](http://andreghenriques.com). March 2027. Submitted.
      links:
        arXiv:2703.01234 [math.OA]: https://arxiv.org/abs/2703.01234
```

**Move a conference from Upcoming to a past year.** In `_data/conferences.yml`, cut the block that starts with `- ` and paste it under that year.

**Edit a paragraph.** Open the page file and change the text. Write a link as `[words](https://address)`, bold as `**bold**` and italics as `*italics*`. A blank line starts a new paragraph.

## Formatting rules for the `.yml` files

- **Indentation matters.** Use spaces, not tabs, and line new entries up with the entries around them.
- **When to add quotes:** if a value *starts* with `[` (a link) or `'`, or contains `: ` (colon then space), put the whole value in double quotes: `where: "[Seminar](https://...), Oxford"`.
- `#` starts a comment, which never shows on the site.

## Preview on your computer (optional)

You only need to do this setup once. Ruby 3.3 is already installed on this Mac.

```bash
cd ~/Website && export PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH" && bundle install
```

Each time you want to preview, run:

```bash
cd ~/Website && export LANG=en_US.UTF-8 PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH" && bundle exec jekyll serve
```

Then open http://localhost:4000. The preview refreshes whenever you save a file, except `_config.yml`: after editing that, stop the preview with Ctrl+C and start it again.

## Publish

Commit and push to the `main` branch on GitHub. GitHub Pages rebuilds the site, and
www.n-nivedita.com updates about a minute later. If a `.yml` file has a mistake, GitHub
emails you and the live site keeps its previous version.
