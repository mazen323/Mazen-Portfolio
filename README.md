# Mazen Ahmed · Portfolio

Front-End Developer in Cairo (React.js · Next.js · Magento 2). This is the source of my portfolio: six client products in production, their measured Lighthouse scores, and a small robot called Volt that answers questions about my work.

**[Open the site](https://mazen323.github.io/Mazen-Portfolio/)** · [النسخة العربية](https://mazen323.github.io/Mazen-Portfolio/ar/) · [LinkedIn](https://www.linkedin.com/in/mazen-elbardan) · [Email](mailto:mazen.ahmed.dev@gmail.com)

[![The portfolio's home page, light theme](Images/home-light.webp)](https://mazen323.github.io/Mazen-Portfolio/)

## What is in it

- **Case studies with real numbers.** Each of the six client projects shows what I built, its stack, and its mobile Lighthouse scores.
- **Volt, a chat guide.** Visitors ask about my projects, stack or results in their own words, in English or Arabic. Answers come with the matching data card under them.
- **Two languages, one build.** English at the root, Arabic at `/ar/` with a full right-to-left layout, its own fonts and its own page for search engines.
- **Light and dark themes**, a `Ctrl K` command palette, and a one-page résumé that can be read on the page or downloaded as a PDF.
- **Live page vitals.** The site times itself in the visitor's browser and shows the numbers.

| Dark theme | Arabic (right to left) |
| --- | --- |
| ![Home page, dark theme](Images/home-dark.webp) | ![Home page in Arabic](Images/home-ar.webp) |

| A case study | On a phone |
| --- | --- |
| ![A case study with its Lighthouse scores](Images/work.webp) | <img src="Images/mobile.webp" alt="Home page on a phone" width="260"> |

## How Volt works

Volt has two engines, and the second is optional.

1. **A built-in brain** ([voltBrain.js](src/components/Home/voltBrain.js)). It runs in the browser with no network. It reads the message, repairs typos, works out whether it is about my work, and builds the answer from the data in [profile.js](src/data/profile.js). It cannot make anything up, and it turns down off-topic questions and prompt injection.
2. **A free AI model** through [OpenRouter](https://openrouter.ai) ([voltAI.js](src/components/Home/voltAI.js)). For a typed question, the model writes the sentence from the same facts, while the built-in brain keeps the data cards and the follow-up suggestions. Answers the model wrote are labelled as such.

If the model is off, out of its daily quota, slow, or answers in the wrong language, the built-in answer is shown instead. The chat never depends on the network.

## Built with

| | |
| --- | --- |
| UI | React 17, React Router 6, hand-written CSS on top of the Bootstrap grid |
| Motion | CSS animations, a three.js particle field (loaded lazily), Intersection Observer |
| Languages | A small `L(english, arabic)` helper; RTL styles generated with `postcss-rtlcss` |
| Build and hosting | Create React App, GitHub Actions, GitHub Pages |

## Run it locally

Needs Node 20.

```sh
git clone https://github.com/mazen323/Mazen-Portfolio.git
cd Mazen-Portfolio
npm install
npm start
```

The site opens at `http://localhost:3000/Mazen-Portfolio/`, and the Arabic version at `/Mazen-Portfolio/ar/`.

| Command | What it does |
| --- | --- |
| `npm start` | Generates the RTL styles, then starts the dev server |
| `npm run build` | Production build in `build/`, including the Arabic page |
| `npm run rtl` | Regenerates the RTL styles only |

### Turning on Volt's AI engine (optional)

Without a key, Volt runs on its built-in brain and nothing else is needed.

1. Copy `.env.example` to `.env.local`.
2. Put an OpenRouter API key in `REACT_APP_OPENROUTER_KEY`, in `.env.local` only.
3. Restart `npm start`.

The key is compiled into the public JavaScript, so anyone can read it. Use a key made only for this site, with a credit limit, on an account with no credit. Only free models are accepted (`openrouter/free`, or an id ending in `:free`).

To switch engines in a browser without rebuilding, open the site once with `?volt=local` or `?volt=ai`; `?volt=auto` goes back to the default.

## Where things are

```
src/
  data/profile.js          all content: projects, scores, skills, résumé facts
  i18n.js                  language detection and the L(en, ar) helper
  components/
    Home/                  hero, Volt (VoltCard, voltBrain, voltAI)
    Projects/              case studies
    Guide.js               Volt as a floating guide while scrolling
    CommandPalette.js      Ctrl K navigation
  style.css, sections.css  the stylesheets (the *.bidi.css files are generated)
scripts/
  build-rtl.js             writes the RTL mirror of the stylesheets
  postbuild-ar.js          writes the Arabic page into the build
```

To change what the site says, edit `src/data/profile.js`. Volt's answers follow it automatically.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages ([workflow](.github/workflows/static.yml)). Volt's AI engine is configured there with an Actions secret `OPENROUTER_KEY`, and optional variables `VOLT_ENGINE` (`ai` or `local`) and `VOLT_MODEL`.

## Contact

Mazen Ahmed Awad · [mazen.ahmed.dev@gmail.com](mailto:mazen.ahmed.dev@gmail.com) · [LinkedIn](https://www.linkedin.com/in/mazen-elbardan) · [GitHub](https://github.com/mazen323)
