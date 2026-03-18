import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"]
}

type SupportedElement = HTMLInputElement | HTMLTextAreaElement

let activeElement: SupportedElement | null = null
let currentSuggestion = ""
let hintElement: HTMLDivElement | null = null
let debounceHandle: number | null = null

const isSupportedElement = (element: Element | null): element is SupportedElement =>
  element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement

const isTextLikeInput = (element: HTMLInputElement) => {
  const allowedTypes = new Set([
    "email",
    "search",
    "tel",
    "text",
    "url"
  ])

  return allowedTypes.has(element.type)
}

const canEnhance = (element: SupportedElement) => {
  if (element instanceof HTMLTextAreaElement) {
    return !element.readOnly && !element.disabled
  }

  return !element.readOnly && !element.disabled && isTextLikeInput(element)
}

const getFieldLabel = (element: SupportedElement) => {
  const explicitLabel =
    element.getAttribute("aria-label") ||
    element.getAttribute("placeholder") ||
    element.name

  if (explicitLabel) {
    return explicitLabel
  }

  const label = element.closest("label")
  return label?.textContent?.trim() || "form field"
}

const ensureHintElement = () => {
  if (hintElement) {
    return hintElement
  }

  hintElement = document.createElement("div")
  hintElement.style.position = "fixed"
  hintElement.style.zIndex = "2147483647"
  hintElement.style.maxWidth = "360px"
  hintElement.style.padding = "8px 10px"
  hintElement.style.borderRadius = "8px"
  hintElement.style.background = "#0f172a"
  hintElement.style.color = "#e2e8f0"
  hintElement.style.boxShadow = "0 10px 30px rgba(15, 23, 42, 0.24)"
  hintElement.style.fontSize = "12px"
  hintElement.style.lineHeight = "1.5"
  hintElement.style.pointerEvents = "none"
  hintElement.style.display = "none"
  hintElement.style.fontFamily =
    "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
  document.body.appendChild(hintElement)

  return hintElement
}

const hideHint = () => {
  currentSuggestion = ""
  if (hintElement) {
    hintElement.style.display = "none"
  }
}

const renderHint = (element: SupportedElement, suggestion: string) => {
  const rect = element.getBoundingClientRect()
  const hint = ensureHintElement()

  hint.textContent = `Suggestion: ${suggestion} (press Tab to accept)`
  hint.style.left = `${Math.min(rect.left, window.innerWidth - 380)}px`
  hint.style.top = `${Math.min(rect.bottom + 8, window.innerHeight - 48)}px`
  hint.style.display = "block"
}

const requestSuggestion = (element: SupportedElement) => {
  const typedText = element.value.trim()

  if (typedText.length < 8) {
    hideHint()
    return
  }

  chrome.runtime.sendMessage(
    {
      type: "GET_AUTOCOMPLETE",
      payload: {
        fieldLabel: getFieldLabel(element),
        fieldName: element.getAttribute("name") || undefined,
        formContext: element.form?.innerText?.slice(0, 240) || undefined,
        pageUrl: window.location.href,
        typedText
      }
    },
    (response) => {
      if (chrome.runtime.lastError || !response?.enabled || response?.error) {
        hideHint()
        return
      }

      currentSuggestion = response.suggestion || ""

      if (!currentSuggestion) {
        hideHint()
        return
      }

      renderHint(element, currentSuggestion)
    }
  )
}

document.addEventListener("focusin", (event) => {
  const target = event.target instanceof Element ? event.target : null

  if (!isSupportedElement(target) || !canEnhance(target)) {
    activeElement = null
    hideHint()
    return
  }

  activeElement = target
})

document.addEventListener("focusout", () => {
  activeElement = null
  hideHint()
})

document.addEventListener("input", (event) => {
  const target = event.target instanceof Element ? event.target : null

  if (!isSupportedElement(target) || target !== activeElement) {
    return
  }

  if (debounceHandle) {
    window.clearTimeout(debounceHandle)
  }

  debounceHandle = window.setTimeout(() => {
    requestSuggestion(target)
  }, 350)
})

document.addEventListener("keydown", (event) => {
  if (event.key !== "Tab" || !activeElement || !currentSuggestion) {
    return
  }

  event.preventDefault()
  activeElement.value = currentSuggestion
  activeElement.dispatchEvent(new Event("input", { bubbles: true }))
  hideHint()
})

window.addEventListener("scroll", () => {
  if (!activeElement || !currentSuggestion) {
    return
  }

  renderHint(activeElement, currentSuggestion)
})
