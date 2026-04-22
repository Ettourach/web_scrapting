const fs = require('fs');
const path = require('path');
const axios = require('axios');
const cheerio = require('cheerio');

async function scrape() {
  const configPath = path.join(__dirname, 'scrape.config.json');

  if (!fs.existsSync(configPath)) {
    throw new Error('Missing scrape.config.json.');
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const { url, output = 'output.json', selectors } = config;

  if (!url || !selectors || !selectors.items || !selectors.fields) {
    throw new Error('Invalid config. Required: url, selectors.items, selectors.fields.');
  }

  const response = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; SimpleScraper/1.0)'
    },
    timeout: 15000
  });

  const $ = cheerio.load(response.data);
  const rows = [];

  $(selectors.items).each((_, itemEl) => {
    const $item = $(itemEl);
    const row = {};

    for (const [fieldName, fieldConfig] of Object.entries(selectors.fields)) {
      if (typeof fieldConfig === 'string') {
        if (fieldConfig === '$self') {
          row[fieldName] = $item.text().trim();
        } else {
          row[fieldName] = $item.find(fieldConfig).first().text().trim();
        }
      } else if (fieldConfig && typeof fieldConfig === 'object') {
        const selected = fieldConfig.selector ? $item.find(fieldConfig.selector).first() : $item;

        if (fieldConfig.attr) {
          const rawValue = selected.attr(fieldConfig.attr) || '';

          if (fieldConfig.attr === 'href' && rawValue) {
            try {
              row[fieldName] = new URL(rawValue, url).href;
            } catch {
              row[fieldName] = rawValue;
            }
          } else {
            row[fieldName] = rawValue;
          }
        } else {
          row[fieldName] = selected.text().trim();
        }
      } else {
        row[fieldName] = '';
      }
    }

    if (Object.values(row).some((value) => value && String(value).trim() !== '')) {
      rows.push(row);
    }
  });

  const outputPath = path.join(__dirname, output);
  fs.writeFileSync(outputPath, JSON.stringify(rows, null, 2), 'utf8');

  console.log(`Scraped ${rows.length} items.`);
  console.log(`Saved JSON to: ${outputPath}`);
}

scrape().catch((error) => {
  console.error('Scrape failed:', error.message);
  process.exit(1);
});
