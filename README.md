# Niharika Reddy | Portfolio website

A static website built with plain HTML, CSS and JavaScript. No build tools or installs needed.

## Folder structure

```
niharika-portfolio/
├── index.html          All page content (edit text here)
├── css/style.css       All styling (colors and fonts are at the top)
├── js/main.js          Mobile menu, active menu link, hero chart
├── assets/
│   ├── images/         favicon.svg, and your profile photo
│   └── resume/         Put Niharika_Reddy_Resume.pdf here
└── README.md
```

## Run it

Double-click `index.html`, or in VS Code use the "Live Server" extension.

## What to edit

1. **Find placeholders.** Anything in `[square brackets]` with a dashed underline still needs your real information.
   Search `index.html` for `class="ph"` to find them all. Delete the `ph` class once the text is real.
2. **Contact links.** In the Contact section, replace `your.email@example.com`, `your-linkedin-id` and `your-github-username`.
3. **Projects.** Each project is one `<article class="project">` block. Copy a block to add a project.
4. **Resume.** Save your PDF as `assets/resume/Niharika_Reddy_Resume.pdf`.
5. **Photo.** Follow the `EDIT: photo` comment in the About section.
6. **Skills.** Replace each `[Add a skill]` chip. Copy a `<li>` line to add more.
7. **Colors.** Change the values under `/* 1. Theme variables */` at the top of `css/style.css`.

The on-page owner editor saves changes only in that browser's local storage. It does not update the repository or the published site; copy those changes into the source files and push them to GitHub to publish them.

Only add achievements, certificates and project results that are true and that you can back up.

## Publish for free

- **GitHub Pages:** push this folder to a repository, then Settings > Pages > deploy from the `main` branch.
- **Netlify:** drag the folder onto app.netlify.com/drop.
