import { useEffect, useState } from 'react'
import './App.css'
import { StringInputField } from './components/StringInputField'
import { fetchStringAttribute, saveStringAttribute } from './mockStringAttribute'

function App() {
  const [attribute, setAttribute] = useState(null)

  useEffect(() => {
    let isMounted = true

    fetchStringAttribute().then((fetchedAttribute) => {
      if (isMounted) {
        setAttribute(fetchedAttribute)
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <main className="app-shell">
      <section className="workbench" aria-label="String input component demo">
        {attribute ? (
          <StringInputField
            key={`${attribute.id}:${attribute.savedValue ?? 'empty'}`}
            attribute={attribute}
            onSave={saveStringAttribute}
          />
        ) : (
          <div className="loading-field">Loading...</div>
        )}
      </section>
    </main>
  )
}

export default App
