import { useEffect, useState, type CSSProperties } from "react"

type Settings = {
  apiBaseUrl: string
  enabled: boolean
  profileSummary: string
}

const defaultSettings: Settings = {
  apiBaseUrl: "http://localhost:3001",
  enabled: true,
  profileSummary:
    "Product-minded professional with strong communication and execution skills."
}

function IndexPopup() {
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [status, setStatus] = useState("Loading settings...")

  useEffect(() => {
    void chrome.storage.local
      .get(["apiBaseUrl", "enabled", "profileSummary"])
      .then((stored) => {
        const typedStored = stored as Partial<Settings>

        setSettings({
          apiBaseUrl: typedStored.apiBaseUrl ?? defaultSettings.apiBaseUrl,
          enabled: typedStored.enabled ?? defaultSettings.enabled,
          profileSummary:
            typedStored.profileSummary ?? defaultSettings.profileSummary
        })
        setStatus("Ready")
      })
  }, [])

  const saveSettings = async () => {
    await chrome.storage.local.set(settings)
    setStatus("Saved")
  }

  return (
    <main
      style={{
        width: 360,
        padding: 16,
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
        background: "#0f172a",
        color: "#e2e8f0"
      }}>
      <h1 style={{ marginTop: 0, marginBottom: 8, fontSize: 20 }}>
        CV Copilot
      </h1>
      <p style={{ marginTop: 0, color: "#94a3b8", lineHeight: 1.5 }}>
        Configure the local API and the profile summary used for autocomplete
        suggestions.
      </p>

      <label style={{ display: "block", marginBottom: 12 }}>
        <div style={{ marginBottom: 6, fontWeight: 600 }}>API Base URL</div>
        <input
          value={settings.apiBaseUrl}
          onChange={(event) =>
            setSettings((current) => ({
              ...current,
              apiBaseUrl: event.target.value
            }))
          }
          style={inputStyle}
        />
      </label>

      <label style={{ display: "block", marginBottom: 12 }}>
        <div style={{ marginBottom: 6, fontWeight: 600 }}>Profile Summary</div>
        <textarea
          value={settings.profileSummary}
          onChange={(event) =>
            setSettings((current) => ({
              ...current,
              profileSummary: event.target.value
            }))
          }
          rows={5}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </label>

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 16
        }}>
        <input
          checked={settings.enabled}
          onChange={(event) =>
            setSettings((current) => ({
              ...current,
              enabled: event.target.checked
            }))
          }
          type="checkbox"
        />
        Enable autocomplete on supported pages
      </label>

      <button onClick={() => void saveSettings()} style={buttonStyle}>
        Save settings
      </button>

      <p style={{ marginBottom: 0, color: "#94a3b8" }}>{status}</p>
    </main>
  )
}

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #334155",
  background: "#111827",
  color: "#e2e8f0",
  boxSizing: "border-box"
}

const buttonStyle: CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "none",
  cursor: "pointer",
  background: "#22c55e",
  color: "#052e16",
  fontWeight: 700
}

export default IndexPopup
