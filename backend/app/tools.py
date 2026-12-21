from typing import Any, Dict, List

BROWSER_TOOLS: List[Dict[str, Any]] = [
    {
        "type": "function",
        "function": {
            "name": "get_page_info",
            "description": "Get metadata about the current active browser tab (URL, title, scroll position, viewport size).",
            "parameters": {"type": "object", "properties": {}, "required": []},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "read_page_content",
            "description": "Read the visible text content of the current webpage.",
            "parameters": {
                "type": "object",
                "properties": {
                    "max_chars": {
                        "type": "integer",
                        "description": "Maximum characters to return (default 8000).",
                    }
                },
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "inspect_dom",
            "description": "Inspect a summarized DOM structure of the current page or a specific region.",
            "parameters": {
                "type": "object",
                "properties": {
                    "selector": {
                        "type": "string",
                        "description": "Optional CSS selector to scope the DOM inspection.",
                    }
                },
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "find_interactive_elements",
            "description": "List visible interactive elements (buttons, links, inputs, selects) with their generated element_id, tag, text, aria-label, placeholder, and role.",
            "parameters": {
                "type": "object",
                "properties": {
                    "filter_text": {
                        "type": "string",
                        "description": "Optional text to filter matching interactive elements.",
                    }
                },
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "click_element",
            "description": "Click an interactive element identified by its element_id from find_interactive_elements.",
            "parameters": {
                "type": "object",
                "properties": {
                    "element_id": {
                        "type": "string",
                        "description": "The layz-id of the element to click.",
                    },
                    "description": {
                        "type": "string",
                        "description": "Human-readable description of what is being clicked.",
                    },
                },
                "required": ["element_id", "description"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "enter_text",
            "description": "Type text into an input or textarea element identified by element_id, optionally pressing Enter.",
            "parameters": {
                "type": "object",
                "properties": {
                    "element_id": {"type": "string", "description": "The layz-id of the input element."},
                    "text": {"type": "string", "description": "The text to enter."},
                    "submit": {"type": "boolean", "description": "Whether to press Enter after typing."},
                },
                "required": ["element_id", "text"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "select_option",
            "description": "Select an option from a <select> dropdown element.",
            "parameters": {
                "type": "object",
                "properties": {
                    "element_id": {"type": "string", "description": "The layz-id of the select element."},
                    "value": {"type": "string", "description": "The option value or visible text to select."},
                },
                "required": ["element_id", "value"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "scroll_page",
            "description": "Scroll the current webpage up, down, or to top/bottom.",
            "parameters": {
                "type": "object",
                "properties": {
                    "direction": {
                        "type": "string",
                        "enum": ["down", "up", "top", "bottom"],
                        "description": "Scroll direction.",
                    },
                    "amount": {
                        "type": "integer",
                        "description": "Pixels to scroll for up/down (default 600).",
                    },
                },
                "required": ["direction"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "navigate_to_url",
            "description": "Navigate the active tab to a given http/https URL.",
            "parameters": {
                "type": "object",
                "properties": {
                    "url": {"type": "string", "description": "The target URL."}
                },
                "required": ["url"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "open_tab",
            "description": "Open a new browser tab at the specified URL.",
            "parameters": {
                "type": "object",
                "properties": {
                    "url": {"type": "string", "description": "The URL to open in a new tab."}
                },
                "required": ["url"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "switch_tab",
            "description": "Switch to an open browser tab by tab_id or title substring.",
            "parameters": {
                "type": "object",
                "properties": {
                    "tab_id": {"type": "integer", "description": "Chrome tab ID."},
                    "title_contains": {"type": "string", "description": "Substring of tab title."},
                },
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "extract_structured_data",
            "description": "Extract structured items (e.g., product listings, prices, ratings, links) from the current page.",
            "parameters": {
                "type": "object",
                "properties": {
                    "item_type": {
                        "type": "string",
                        "description": "What kind of items to extract, e.g. 'products', 'articles', 'links'.",
                    }
                },
                "required": ["item_type"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "capture_screenshot",
            "description": "Capture a screenshot of the visible tab for visual inspection.",
            "parameters": {"type": "object", "properties": {}, "required": []},
        },
    },
]
