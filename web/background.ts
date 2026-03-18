type SuggestionRequest = {
  fieldLabel: string
  fieldName?: string
  formContext?: string
  pageUrl?: string
  typedText: string
}

type ExtensionSettings = {
  apiBaseUrl?: string
  enabled?: boolean
  profileSummary?: string
}

const getSettings = async (): Promise<Required<ExtensionSettings>> => {
  const stored = (await chrome.storage.local.get([
    "apiBaseUrl",
    "enabled",
    "profileSummary"
  ])) as ExtensionSettings

  return {
    apiBaseUrl: stored.apiBaseUrl ?? "http://localhost:3001",
    enabled: stored.enabled ?? true,
    profileSummary:
      stored.profileSummary ??
      "Professional with transferable skills and a strong record of execution."
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const settings = await getSettings()
  await chrome.storage.local.set(settings)
})

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "GET_AUTOCOMPLETE") {
    return false
  }

  void (async () => {
    const settings = await getSettings()

    if (!settings.enabled) {
      sendResponse({ enabled: false })
      return
    }

    const payload: SuggestionRequest = message.payload

    try {
      const response = await fetch(
        `${settings.apiBaseUrl}/v1/autocomplete/suggest`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...payload,
            profileSummary: settings.profileSummary
          })
        }
      )

      if (!response.ok) {
        sendResponse({
          enabled: true,
          error: `API request failed with ${response.status}`
        })
        return
      }

      const data = await response.json()
      sendResponse({
        enabled: true,
        suggestion: data.suggestion
      })
    } catch (error) {
      sendResponse({
        enabled: true,
        error: error instanceof Error ? error.message : "Unknown error"
      })
    }
  })()

  return true
})
