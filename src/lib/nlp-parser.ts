export interface ParsedAction {
  actionType: string;
  target: string | null;
  value: string | null;
  description: string;
  selector: string | null;
  url: string | null;
}

const ACTION_PATTERNS: Array<{
  pattern: RegExp;
  handler: (match: RegExpMatchArray) => ParsedAction;
}> = [
  // Navigate / Open / Go to URL
  {
    pattern:
      /(?:navigate|open|go|visit|browse|went)\s+(?:to\s+)?(?:the\s+)?(?:website\s+)?(?:url\s+)?["']?(https?:\/\/[^\s"']+|(?:www\.)?[\w.-]+\.(?:com|org|net|io|co|in|edu)[^\s"']*)["']?/i,
    handler: (match) => {
      let url = match[1];
      if (!url.startsWith("http")) url = "https://" + url;
      return {
        actionType: "navigate",
        target: null,
        value: url,
        description: `Navigate to ${url}`,
        selector: null,
        url,
      };
    },
  },
  // Open website by name (e.g., "opened amazon")
  {
    pattern:
      /(?:open(?:ed)?|go|went|visit(?:ed)?)\s+(?:to\s+)?(?:the\s+)?(amazon|google|flipkart|ebay|walmart|youtube|facebook|twitter|instagram|linkedin|github|netflix|spotify)/i,
    handler: (match) => {
      const siteMap: Record<string, string> = {
        amazon: "https://www.amazon.com",
        google: "https://www.google.com",
        flipkart: "https://www.flipkart.com",
        ebay: "https://www.ebay.com",
        walmart: "https://www.walmart.com",
        youtube: "https://www.youtube.com",
        facebook: "https://www.facebook.com",
        twitter: "https://www.twitter.com",
        instagram: "https://www.instagram.com",
        linkedin: "https://www.linkedin.com",
        github: "https://www.github.com",
        netflix: "https://www.netflix.com",
        spotify: "https://www.spotify.com",
      };
      const site = match[1].toLowerCase();
      const url = siteMap[site] || `https://www.${site}.com`;
      return {
        actionType: "navigate",
        target: null,
        value: url,
        description: `Open ${match[1]} website`,
        selector: null,
        url,
      };
    },
  },
  // Search / Type in search bar
  {
    pattern:
      /(?:search(?:ed)?|type(?:d)?|enter(?:ed)?|input)\s+(?:for\s+)?["']?([^"'\n]+?)["']?\s+(?:in\s+(?:the\s+)?(?:search\s*(?:bar|box|field|input))|on\s+(?:the\s+)?search)/i,
    handler: (match) => ({
      actionType: "type",
      target: "search bar",
      value: match[1].trim(),
      description: `Type "${match[1].trim()}" in search bar`,
      selector: 'input[type="search"], input[name="q"], #search-input, .search-input',
      url: null,
    }),
  },
  // Browse/search for something (general search)
  {
    pattern:
      /(?:search(?:ed)?|browse(?:d)?|look(?:ed)?)\s+(?:for\s+)?["']?([^"'\n,.]+?)["']?(?:\s+(?:and|then|$)|\s*$|,)/i,
    handler: (match) => ({
      actionType: "type",
      target: "search bar",
      value: match[1].trim(),
      description: `Search for "${match[1].trim()}"`,
      selector: 'input[type="search"], input[name="q"], #twotabsearchtextbox',
      url: null,
    }),
  },
  // Click on specific element
  {
    pattern:
      /(?:click(?:ed)?|tap(?:ped)?|press(?:ed)?)\s+(?:on\s+)?(?:the\s+)?["']?(.+?)["']?\s*(?:button|link|icon|tab|element|option)?(?:\s|$|,|\.)/i,
    handler: (match) => ({
      actionType: "click",
      target: match[1].trim(),
      value: null,
      description: `Click on "${match[1].trim()}"`,
      selector: null,
      url: null,
    }),
  },
  // Add to cart
  {
    pattern: /(?:add(?:ed)?)\s+(?:(?:it|item|product)\s+)?(?:to\s+)?(?:the\s+)?cart/i,
    handler: () => ({
      actionType: "click",
      target: "Add to Cart button",
      value: null,
      description: "Click Add to Cart button",
      selector: '#add-to-cart-button, [name="add-to-cart"], .add-to-cart-btn, button:has-text("Add to Cart")',
      url: null,
    }),
  },
  // See/check/view price
  {
    pattern: /(?:see|check(?:ed)?|view(?:ed)?|look(?:ed)?\s+at)\s+(?:the\s+)?price/i,
    handler: () => ({
      actionType: "extract",
      target: "price",
      value: null,
      description: "Extract price information from the page",
      selector: ".a-price, .price, #price, .product-price, [data-price]",
      url: null,
    }),
  },
  // Scroll
  {
    pattern: /(?:scroll(?:ed)?)\s+(?:down|up|to\s+(?:the\s+)?bottom|to\s+(?:the\s+)?top)/i,
    handler: (match) => ({
      actionType: "scroll",
      target: match[0].toLowerCase().includes("up") ? "up" : "down",
      value: null,
      description: `Scroll ${match[0].toLowerCase().includes("up") ? "up" : "down"}`,
      selector: null,
      url: null,
    }),
  },
  // Select / Choose from dropdown
  {
    pattern:
      /(?:select(?:ed)?|chose|choose|pick(?:ed)?)\s+["']?(.+?)["']?\s+(?:from|in)\s+(?:the\s+)?(?:dropdown|menu|list|select)/i,
    handler: (match) => ({
      actionType: "select",
      target: "dropdown",
      value: match[1].trim(),
      description: `Select "${match[1].trim()}" from dropdown`,
      selector: "select",
      url: null,
    }),
  },
  // Type / Enter text in field
  {
    pattern:
      /(?:type(?:d)?|enter(?:ed)?|fill(?:ed)?|input)\s+["']?(.+?)["']?\s+(?:in(?:to)?|on)\s+(?:the\s+)?(.+?)(?:\s+field|\s+input|\s+box)?$/i,
    handler: (match) => ({
      actionType: "type",
      target: match[2].trim(),
      value: match[1].trim(),
      description: `Type "${match[1].trim()}" in ${match[2].trim()} field`,
      selector: null,
      url: null,
    }),
  },
  // Press Enter / Submit
  {
    pattern: /(?:press(?:ed)?|hit)\s+(?:the\s+)?enter(?:\s+key)?/i,
    handler: () => ({
      actionType: "keypress",
      target: null,
      value: "Enter",
      description: "Press Enter key",
      selector: null,
      url: null,
    }),
  },
  // Wait
  {
    pattern: /(?:wait(?:ed)?)\s+(?:for\s+)?(\d+)\s*(?:seconds?|secs?|s)/i,
    handler: (match) => ({
      actionType: "wait",
      target: null,
      value: match[1],
      description: `Wait for ${match[1]} seconds`,
      selector: null,
      url: null,
    }),
  },
  // Login / Sign in
  {
    pattern: /(?:log(?:ged)?\s*in|sign(?:ed)?\s*in)\s*(?:with|using)?\s*(?:["']?(.+?)["']?)?$/i,
    handler: (match) => ({
      actionType: "login",
      target: "login form",
      value: match[1]?.trim() || null,
      description: `Log in${match[1] ? ` with ${match[1].trim()}` : ""}`,
      selector: null,
      url: null,
    }),
  },
];

export function parseNaturalLanguage(text: string): ParsedAction[] {
  const actions: ParsedAction[] = [];

  // Split by common delimiters
  const sentences = text
    .split(/(?:\.\s+|\n+|,\s*(?:then|and|after\s+that)\s+|;\s*|\bthen\b|\band\s+then\b)/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const sentence of sentences) {
    let matched = false;
    for (const { pattern, handler } of ACTION_PATTERNS) {
      const match = sentence.match(pattern);
      if (match) {
        actions.push(handler(match));
        matched = true;
        break;
      }
    }
    if (!matched && sentence.length > 5) {
      // Try to infer action from keywords
      if (/click|tap|press/i.test(sentence)) {
        actions.push({
          actionType: "click",
          target: sentence.replace(/(?:click(?:ed)?|tap(?:ped)?|press(?:ed)?)\s*(?:on\s+)?(?:the\s+)?/i, "").trim(),
          value: null,
          description: sentence,
          selector: null,
          url: null,
        });
      } else if (/type|enter|search|browse/i.test(sentence)) {
        actions.push({
          actionType: "type",
          target: "input field",
          value: sentence.replace(/(?:type(?:d)?|enter(?:ed)?|search(?:ed)?|browse(?:d)?)\s*(?:for\s+)?/i, "").trim(),
          description: sentence,
          selector: null,
          url: null,
        });
      }
    }
  }

  return actions;
}

export function generatePlaywrightCode(actions: ParsedAction[]): string {
  const lines: string[] = [
    'const { chromium } = require("playwright");',
    "",
    "(async () => {",
    "  const browser = await chromium.launch({ headless: false });",
    '  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });',
    "  const page = await context.newPage();",
    "",
  ];

  for (const action of actions) {
    lines.push(`  // ${action.description}`);
    switch (action.actionType) {
      case "navigate":
        lines.push(`  await page.goto("${action.value}");`);
        lines.push("  await page.waitForLoadState('networkidle');");
        break;
      case "type":
        if (action.selector) {
          lines.push(`  await page.fill('${action.selector}', "${action.value}");`);
        } else {
          lines.push(`  await page.fill('input', "${action.value}");`);
        }
        break;
      case "click":
        if (action.selector) {
          lines.push(`  await page.click('${action.selector}');`);
        } else {
          lines.push(`  await page.getByText("${action.target}").click();`);
        }
        break;
      case "keypress":
        lines.push(`  await page.keyboard.press("${action.value}");`);
        break;
      case "scroll":
        lines.push(
          `  await page.evaluate(() => window.scrollBy(0, ${action.target === "up" ? -500 : 500}));`
        );
        break;
      case "select":
        lines.push(
          `  await page.selectOption('${action.selector || "select"}', "${action.value}");`
        );
        break;
      case "wait":
        lines.push(`  await page.waitForTimeout(${(parseInt(action.value || "2") * 1000)});`);
        break;
      case "extract":
        lines.push(
          `  const ${action.target}Text = await page.textContent('${action.selector || "body"}');`
        );
        lines.push(`  console.log("${action.target}:", ${action.target}Text);`);
        break;
      case "login":
        lines.push("  // Fill in login credentials");
        lines.push(`  await page.fill('input[type="email"], input[name="username"]', 'your_email');`);
        lines.push(`  await page.fill('input[type="password"]', 'your_password');`);
        lines.push(`  await page.click('button[type="submit"]');`);
        break;
      default:
        lines.push(`  // Action: ${action.description}`);
    }
    lines.push("  await page.waitForTimeout(1000);");
    lines.push("");
  }

  lines.push("  await browser.close();");
  lines.push("})();");

  return lines.join("\n");
}
