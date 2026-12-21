(() => {
  let layzCounter = 0;

  function isVisible(el: Element): boolean {
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.visibility !== "hidden" &&
      style.display !== "none" &&
      style.opacity !== "0"
    );
  }

  function ensureLayzId(el: Element): string {
    const existing = el.getAttribute("data-layz-id");
    if (existing) return existing;
    layzCounter += 1;
    const id = `layz-${layzCounter}`;
    el.setAttribute("data-layz-id", id);
    return id;
  }

  function findByLayzId(id: string): Element | null {
    return document.querySelector(`[data-layz-id="${CSS.escape(id)}"]`);
  }

  function getPageInfo() {
    return {
      url: window.location.href,
      title: document.title,
      scrollY: window.scrollY,
      scrollHeight: document.documentElement.scrollHeight,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    };
  }

  function readPageContent(maxChars = 8000) {
    const text = (document.body?.innerText || "").replace(/\s+/g, " ").trim();
    return {
      url: window.location.href,
      title: document.title,
      content: text.slice(0, maxChars),
      truncated: text.length > maxChars,
    };
  }

  function inspectDom(selector?: string) {
    const root = selector ? document.querySelector(selector) : document.body;
    if (!root) return { error: `Selector '${selector}' not found.` };
    const summary: string[] = [];
    const children = Array.from(root.children).slice(0, 40);
    for (const child of children) {
      const tag = child.tagName.toLowerCase();
      const id = child.id ? `#${child.id}` : "";
      const cls = child.className && typeof child.className === "string"
        ? "." + child.className.trim().split(/\s+/).slice(0, 2).join(".")
        : "";
      const text = (child.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
      summary.push(`<${tag}${id}${cls}> ${text}`);
    }
    return { url: window.location.href, elements: summary };
  }

  function findInteractiveElements(filterText?: string) {
    const candidates = Array.from(
      document.querySelectorAll("a, button, input, textarea, select, [role='button'], [role='link']")
    ).filter(isVisible);

    const filter = (filterText || "").toLowerCase().trim();
    const results = [];

    for (const el of candidates) {
      const htmlEl = el as HTMLElement;
      const text = (htmlEl.innerText || htmlEl.getAttribute("aria-label") || htmlEl.getAttribute("placeholder") || "")
        .replace(/\s+/g, " ")
        .trim();
      if (filter && !text.toLowerCase().includes(filter)) continue;

      const id = ensureLayzId(el);
      results.push({
        element_id: id,
        tag: el.tagName.toLowerCase(),
        type: el.getAttribute("type") || undefined,
        text: text.slice(0, 100),
        aria_label: el.getAttribute("aria-label") || undefined,
        placeholder: el.getAttribute("placeholder") || undefined,
        href: el.getAttribute("href") || undefined,
      });
      if (results.length >= 60) break;
    }

    return { url: window.location.href, count: results.length, elements: results };
  }

  function clickElement(elementId: string) {
    const el = findByLayzId(elementId) as HTMLElement | null;
    if (!el) return { error: `Element '${elementId}' not found on page.` };
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.click();
    return { status: "clicked", element_id: elementId, url: window.location.href };
  }

  function enterText(elementId: string, text: string, submit = false) {
    const el = findByLayzId(elementId) as HTMLInputElement | HTMLTextAreaElement | null;
    if (!el) return { error: `Input element '${elementId}' not found.` };
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus();
    el.value = text;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    if (submit) {
      el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true }));
      el.form?.submit();
    }
    return { status: "entered_text", element_id: elementId, submitted: submit };
  }

  function selectOption(elementId: string, value: string) {
    const el = findByLayzId(elementId) as HTMLSelectElement | null;
    if (!el || el.tagName.toLowerCase() !== "select") {
      return { error: `Select element '${elementId}' not found.` };
    }
    const option = Array.from(el.options).find(
      (opt) => opt.value === value || opt.text.toLowerCase().includes(value.toLowerCase())
    );
    if (!option) return { error: `Option '${value}' not found.` };
    el.value = option.value;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { status: "selected", element_id: elementId, value: option.value };
  }

  function scrollPage(direction: string, amount = 600) {
    if (direction === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    else if (direction === "bottom") window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
    else if (direction === "up") window.scrollBy({ top: -amount, behavior: "smooth" });
    else window.scrollBy({ top: amount, behavior: "smooth" });
    return { status: "scrolled", direction, scrollY: window.scrollY };
  }

  function extractStructuredData(itemType: string) {
    const headings = Array.from(document.querySelectorAll("h1, h2, h3"))
      .filter(isVisible)
      .slice(0, 25)
      .map((h) => (h.textContent || "").replace(/\s+/g, " ").trim());
    return {
      url: window.location.href,
      title: document.title,
      item_type: itemType,
      headings,
      text_sample: (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 3000),
    };
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type !== "EXECUTE_TOOL") return false;
    const { tool, args = {} } = message;
    try {
      let result: Record<string, unknown>;
      switch (tool) {
        case "get_page_info":
          result = getPageInfo();
          break;
        case "read_page_content":
          result = readPageContent(args.max_chars);
          break;
        case "inspect_dom":
          result = inspectDom(args.selector);
          break;
        case "find_interactive_elements":
          result = findInteractiveElements(args.filter_text);
          break;
        case "click_element":
          result = clickElement(args.element_id);
          break;
        case "enter_text":
          result = enterText(args.element_id, args.text, args.submit);
          break;
        case "select_option":
          result = selectOption(args.element_id, args.value);
          break;
        case "scroll_page":
          result = scrollPage(args.direction, args.amount);
          break;
        case "extract_structured_data":
          result = extractStructuredData(args.item_type);
          break;
        default:
          result = { error: `Unknown content tool: ${tool}` };
      }
      sendResponse(result);
    } catch (err) {
      sendResponse({ error: String(err) });
    }
    return true;
  });
})();
