const userForm = document.getElementById("personalize-form");
const userNameInput = document.getElementById("user-name");
const userFocusSelect = document.getElementById("user-focus");
const welcomeBadge = document.getElementById("welcome-badge");
const cardsHeading = document.getElementById("cards-heading");
const cardsGrid = document.getElementById("cards-grid");

const aiForm = document.getElementById("ai-form");
const apiKeyInput = document.getElementById("openai-key");
const promptInput = document.getElementById("prompt-input");
const componentTypeSelect = document.getElementById("component-type");
const outputTag = document.getElementById("output-tag");
const outputTitle = document.getElementById("output-title");
const outputBody = document.getElementById("output-body");
const outputCode = document.getElementById("output-code");
const aiVisual = document.getElementById("ai-visual");

const focusTemplates = {
    "Frontend Web Development": [
        {
            title: "Responsive Grid Navbar",
            desc: "Sticky top navigation with accessible focus states and mobile wrap support.",
            meta: "CSS Flexbox • Semantic HTML"
        },
        {
            title: "Interactive Feature Card",
            desc: "High-contrast content card with subtle elevation and structured metadata.",
            meta: "CSS Grid • ARIA Ready"
        },
        {
            title: "Validated Contact Form",
            desc: "Clean stacked form inputs with native browser validation and clear labels.",
            meta: "Forms • UX Best Practice"
        }
    ],
    "E-Commerce & Product UI": [
        {
            title: "Product Quick-View Card",
            desc: "Displays pricing, stock badge, and primary add-to-cart action clearly.",
            meta: "Conversion UI • Card Pattern"
        },
        {
            title: "Promo Hero Banner",
            desc: "Split hero layout highlighting seasonal offers with dual call-to-action buttons.",
            meta: "Hero Section • Responsive"
        },
        {
            title: "Checkout Shipping Form",
            desc: "Streamlined address capture designed to reduce cart abandonment.",
            meta: "Form UX • Mobile First"
        }
    ],
    "Portfolio & Landing Pages": [
        {
            title: "Case Study Showcase Card",
            desc: "Highlights project problem, tech stack tags, and live demo link.",
            meta: "Portfolio • Grid Layout"
        },
        {
            title: "Personal Brand Hero",
            desc: "Bold headline paired with a concise bio and direct contact trigger.",
            meta: "Above-the-Fold • Typography"
        },
        {
            title: "Client Inquiry Form",
            desc: "Lightweight message form for freelance or recruiter outreach.",
            meta: "Lead Capture • Accessible"
        }
    ],
    "Dashboard & Analytics": [
        {
            title: "KPI Metric Summary Card",
            desc: "Displays key performance numbers alongside trend indicators.",
            meta: "Data UI • Auto-Fit Grid"
        },
        {
            title: "Workspace Filter Bar",
            desc: "Compact form controls to slice metrics by date range or category.",
            meta: "Controls • Flexbox"
        },
        {
            title: "Top Status Navbar",
            desc: "Persistent header bar with quick navigation across views.",
            meta: "App Shell • Sticky Header"
        }
    ]
};

function applyPersonalization() {
    const savedName = localStorage.getItem("promptui_name") || "Developer";
    const savedFocus = localStorage.getItem("promptui_focus") || "Frontend Web Development";

    userNameInput.value = savedName === "Developer" ? "" : savedName;
    userFocusSelect.value = savedFocus;
    welcomeBadge.textContent = `Welcome back, ${savedName} • ${savedFocus}`;
    cardsHeading.textContent = `Recommended Components for ${savedFocus}`;

    const items = focusTemplates[savedFocus] || focusTemplates["Frontend Web Development"];
    cardsGrid.innerHTML = items
        .map(
            (item) => `
      <article class="card">
        <div>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
        </div>
        <span class="card-meta">${item.meta}</span>
      </article>
    `
        )
        .join("");
}

function generateLocalFallback(prompt, type, userName, modeLabel = "Offline AI Mode") {
    const tagMap = {
        "Hero Section": `<section class="hero">\n  <h1>${prompt}</h1>\n  <a href="#start" class="btn">Get Started</a>\n</section>`,
        "Feature Card": `<article class="card">\n  <h3>${prompt}</h3>\n  <p>Structured summary with responsive padding.</p>\n</article>`,
        "Signup Form": `<form class="form-stack">\n  <label for="email">${prompt}</label>\n  <input id="email" type="email" required />\n  <button type="submit">Submit</button>\n</form>`,
        "Navbar": `<header class="navbar">\n  <a href="#">${prompt}</a>\n  <nav><a href="#features">Features</a></nav>\n</header>`
    };

    return {
        tag: `${modeLabel} • ${userName} • ${type}`,
        title: `${type}: ${prompt}`,
        body: `Use a semantic <section> or <article> container with CSS Grid/Flexbox spacing, clear visual hierarchy, and high-contrast text tailored for "${prompt}".`,
        code: tagMap[type]
    };
}

async function fetchOpenAIResponse(apiKey, prompt, type, userName, userFocus) {
    const systemPrompt =
        "You are a concise frontend UI helper. Respond ONLY with valid JSON containing keys: title, advice, htmlSnippet.";
    const userMessage = `User: ${userName} (Focus: ${userFocus}). Component: ${type}. Idea: ${prompt}. Provide a short headline in 'title', 1-2 sentences of CSS/UX advice in 'advice', and clean semantic HTML in 'htmlSnippet'.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userMessage }
            ],
            response_format: { type: "json_object" },
            temperature: 0.7
        })
    });

    if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const parsed = JSON.parse(data.choices[0].message.content);

    return {
        tag: `Live OpenAI • ${userName} • ${type}`,
        title: parsed.title || `${type}: ${prompt}`,
        body: parsed.advice || "Clean semantic layout generated via OpenAI.",
        code: parsed.htmlSnippet || `<!-- ${type} -->`
    };
}

userForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = userNameInput.value.trim() || "Developer";
    const focus = userFocusSelect.value;
    localStorage.setItem("promptui_name", name);
    localStorage.setItem("promptui_focus", focus);
    applyPersonalization();
});

aiForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const prompt = promptInput.value.trim();
    const type = componentTypeSelect.value;
    const apiKey = apiKeyInput ? apiKeyInput.value.trim() : "";
    const userName = localStorage.getItem("promptui_name") || "Developer";
    const userFocus = localStorage.getItem("promptui_focus") || "Frontend Web Development";

    const palettes = [
        "linear-gradient(135deg, #0284c7, #6366f1)",
        "linear-gradient(135deg, #0d9488, #2563eb)",
        "linear-gradient(135deg, #7c3aed, #db2777)",
        "linear-gradient(135deg, #ea580c, #ca8a04)"
    ];
    aiVisual.style.background = palettes[Math.floor(Math.random() * palettes.length)];
    aiVisual.innerHTML = `<span>AI ${type}<br/><small>${prompt.slice(0, 38)}</small></span>`;

    let result;

    if (apiKey) {
        outputTag.textContent = "Generating with OpenAI...";
        outputTitle.textContent = "Contacting OpenAI API...";
        try {
            result = await fetchOpenAIResponse(apiKey, prompt, type, userName, userFocus);
        } catch (error) {
            console.warn("Falling back to local generator:", error);
            result = generateLocalFallback(prompt, type, userName, "Fallback Mode (API Unavailable)");
        }
    } else {
        result = generateLocalFallback(prompt, type, userName, "Offline AI Mode");
    }

    outputTag.textContent = result.tag;
    outputTitle.textContent = result.title;
    outputBody.textContent = result.body;
    outputCode.textContent = result.code;
});

applyPersonalization();