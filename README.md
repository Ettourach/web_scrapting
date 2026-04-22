# Simple Web Scraper

A lightweight, configurable Node.js scraper that extracts page data with CSS selectors and exports clean JSON.

Built for quick MVP workflows: point to a URL, define selectors, and generate structured output in seconds.

## Features

- Config-driven scraping with no code changes required for new targets.
- CSS selector-based extraction for list items and fields.
- Supports text extraction and attribute extraction (for example href).
- Auto-resolves relative links into absolute URLs when extracting href.
- Filters out empty records before saving output.
- Fast setup using a single script.

## Tech Stack

- Node.js
- Axios
- Cheerio

## Project Structure

```text
.
|-- scrape.js              # Scraper runtime
|-- scrape.config.json     # Scraping target and selector config
|-- package.json           # Scripts and dependencies
|-- output.json            # Example/default output file
|-- ilyasehub-links.json   # Current configured output file
|-- page.html              # Optional captured page sample
```

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the scraper

Edit scrape.config.json:

- url: Target page URL
- output: Output JSON filename
- selectors.items: CSS selector matching each item container
- selectors.fields: Fields to extract for each item

Current config example:

```json
{
  "url": "https://ilyasehub.b12sites.com",
  "output": "ilyasehub-links.json",
  "selectors": {
    "items": "a[href]",
    "fields": {
      "text": "$self",
      "href": {
        "attr": "href"
      }
    }
  }
}
```

### 3. Run

```bash
npm run scrape
```

After execution, the scraper prints:

- Number of items scraped
- Full path to the generated JSON file

## Configuration Reference

### selectors.fields options

1. String selector

Use a CSS selector string to extract text from the first matching element inside each item.

```json
"title": "h2"
```

2. Special value: $self

Extracts text from the whole matched item node.

```json
"text": "$self"
```

3. Object config

- selector (optional): child selector inside the item
- attr (optional): attribute to extract

```json
"link": {
  "selector": "a",
  "attr": "href"
}
```

If attr is href, relative links are normalized to absolute URLs when possible.

## Example Output

```json
[
  {
    "text": "GitHub",
    "href": "https://github.com/username"
  },
  {
    "text": "Portfolio",
    "href": "https://example.com/portfolio"
  }
]
```

## MVP Scope

This version is intentionally minimal and focused on:

- Single-page scraping
- Selector-driven extraction
- JSON export

## Responsible Use

- Only scrape websites you are authorized to access.
- Respect Terms of Service and robots.txt policies.
- Add request pacing and retry logic before scaling to large crawls.

## Troubleshooting

- Missing scrape.config.json
  - Ensure scrape.config.json exists at the project root.
- Empty output
  - Verify selectors.items matches elements on the target page.
  - Check selectors.fields against the page HTML structure.
- Request timeout
  - Confirm target site is reachable and not blocking requests.

## Next Improvements

- Pagination support
- Retries with exponential backoff
- Optional CSV export
- CLI flags for runtime overrides
- Basic automated tests

## License

This project is licensed under the MIT License. See the LICENSE file for details.
