import React, { useState } from "react"
import "./App.css"
import JSONTree from "./components/JSONTree"

export default function App() {
  const [rawJson, setRawJson] = useState('')
  const [parsedJson, setParsedJson] = useState(null)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchTrigger, setSearchTrigger] = useState(0)
  const [theme, setTheme] = useState('light')

  function handleVisualize() {
    try {
      const parsed = JSON.parse(rawJson)
      setParsedJson(parsed)
      setError(null)
    } catch (e) {
      setParsedJson(null)
      setError(e.message)
    }
  }

  function handleSearch() {
    setSearchTrigger((s) => s + 1)
  }

  function handleClear() {
    setRawJson('')
    setParsedJson(null)
    setError(null)
  }

  function toggleTheme() {
    setTheme(t => (t === 'light' ? 'dark' : 'light'))
  }

  return (
    <div className={`app-root ${theme}`}>
      <aside className="sidebar" style={{backgroundColor: theme === 'dark' ? '#0b1220' : 'white'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <h2>JSON Input</h2>
          <button onClick={toggleTheme} title="Toggle dark/light">
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>
        
        <textarea
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
          className="json-input"
          placeholder="Paste or type JSON here..."
        />
        <div className="row">
          <button onClick={handleVisualize}>Visualize</button>
          <button onClick={handleClear}>Clear</button>
        </div>
        {error && <div className="error">Invalid JSON: {error}</div>}

        <hr />

        <h3>Search by JSON path</h3>
        <input
          placeholder='Examples: $.user.address.city  or  items[0].name'
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        <div className="row">
          <button onClick={handleSearch}>Search</button>
        </div>

        <div className="hint">
          Tip: use JSON-path-like queries such as <code>$.user.items[1].name</code>
        </div>
      </aside>

      <main className="viewer" style={{backgroundColor: theme === 'dark' ? '#0b1220' : 'white'}}>
        <JSONTree data={parsedJson} searchQuery={searchQuery} searchTrigger={searchTrigger} theme={theme}/>
      </main>
    </div>
  )
}
