import { useMemo, useState } from 'react'

const STATUS = {
  editing: 'editing',
  saving: 'saving',
  saved: 'saved',
  error: 'error',
}

function InfoIcon({ label = 'Information' }) {
  return (
    <span className="info-icon" role="img" aria-label={label}>
      i
    </span>
  )
}

function StatusIcon({ status }) {
  return <span className={`status-icon status-icon--${status}`} aria-hidden="true" />
}

function ValidationDetails({ attribute }) {
  return (
    <section className="field-details" aria-label={`${attribute.name} details`}>
      <details open>
        <summary>Class</summary>
        <p>
          {attribute.class} <InfoIcon label="Class description" />
        </p>
      </details>

      <details open>
        <summary>Description</summary>
        <p>{attribute.attrDescription}</p>
      </details>

      <details open>
        <summary>Validation Functions</summary>
        <ul className="validation-list">
          {attribute.validationFunctions.map((validation) => (
            <li key={validation.id}>
              {validation.name} <InfoIcon label={validation.description} />
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}

function ErrorPanel({ error }) {
  if (!error) {
    return null
  }

  if (error.type === 'objectValidation') {
    return (
      <section className="error-panel" role="alert" aria-live="polite">
        <h3>Validation Error(s):</h3>
        <ul>
          {error.info.validationFunctions.map((validation) => (
            <li key={validation.id}>
              <strong>{validation.name}:</strong> {validation.hint}
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section className="error-panel" role="alert" aria-live="polite">
      <h3>
        {error.type} ({error.ref}):
      </h3>
      <p>{error.desc}</p>
    </section>
  )
}

function FooterAction({ children, onClick, disabled }) {
  return (
    <button type="button" className="footer-action" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export function StringInputField({ attribute, onSave }) {
  const [value, setValue] = useState(attribute.savedValue ?? '')
  const [savedValue, setSavedValue] = useState(attribute.savedValue)
  const [status, setStatus] = useState(attribute.savedValue === null ? STATUS.editing : STATUS.saved)
  const [error, setError] = useState(null)
  const [detailsVisible, setDetailsVisible] = useState(attribute.savedValue !== null)

  const hasSavedValue = savedValue !== null
  const isSaved = status === STATUS.saved
  const isSaving = status === STATUS.saving
  const isBlocked = isSaved || isSaving
  const valueHasChanged = value !== (savedValue ?? '')

  const footerLabel = useMemo(() => {
    if (isSaving) return 'Saving...'
    if (status === STATUS.error) return 'Error'
    if (isSaved) return 'Saved'
    if (valueHasChanged || !hasSavedValue) return hasSavedValue ? 'Editing...' : 'Editing'
    return 'Not Saved'
  }, [hasSavedValue, isSaved, isSaving, status, valueHasChanged])

  async function handleSave() {
    setStatus(STATUS.saving)
    setError(null)

    try {
      const result = await onSave({
        id: attribute.id,
        newValue: value,
      })

      if (result.res !== null || !result.err) {
        const nextSavedValue = result.res?.savedValue ?? value

        setValue(nextSavedValue)
        setSavedValue(nextSavedValue)
        setStatus(STATUS.saved)
        return
      }

      setError(result.err)
      setStatus(STATUS.error)
    } catch (saveError) {
      setError({
        type: 'javascriptError',
        ref: 'client',
        desc: saveError instanceof Error ? saveError.message : 'Unknown JavaScript-generated error',
      })
      setStatus(STATUS.error)
    }
  }

  function handleBackToEditing() {
    setStatus(STATUS.editing)
  }

  function handleRevert() {
    setValue(savedValue ?? '')
    setError(null)
    setStatus(hasSavedValue ? STATUS.saved : STATUS.editing)
  }

  function handleCancelEdit() {
    setValue(savedValue ?? '')
    setError(null)
    setStatus(STATUS.saved)
  }

  return (
    <article className={`string-field string-field--${status}`}>
      <header className="field-header">
        <div className="field-title">
          <h2>{attribute.name}</h2>
          <InfoIcon label={attribute.attrDescription} />
        </div>
        <button
          type="button"
          className="details-toggle"
          onClick={() => setDetailsVisible((visible) => !visible)}
        >
          {detailsVisible ? 'Hide details' : 'show details'}
        </button>
      </header>

      {detailsVisible ? <ValidationDetails attribute={attribute} /> : null}
      <ErrorPanel error={error} />

      <div className="field-control">
        <input
          aria-label={attribute.name}
          disabled={isBlocked}
          onChange={(event) => {
            setValue(event.target.value)
            if (status === STATUS.saved) {
              setStatus(STATUS.editing)
            }
          }}
          placeholder={attribute.placeholder}
          type="text"
          value={value}
        />
        <button type="button" className="save-button" disabled={isBlocked} onClick={handleSave}>
          {isSaved ? 'Finalize' : 'Save'}
        </button>
      </div>

      <footer className="field-footer">
        <div className="status-line">
          <StatusIcon status={isSaving ? 'saving' : status} />
          <span>{footerLabel}</span>
        </div>

        <div className="footer-actions">
          {isSaved ? <FooterAction onClick={handleBackToEditing}>Back to editing</FooterAction> : null}
          {status === STATUS.editing && hasSavedValue && valueHasChanged ? (
            <FooterAction onClick={handleCancelEdit}>Cancel Edit</FooterAction>
          ) : null}
          {status !== STATUS.saved && hasSavedValue ? (
            <FooterAction onClick={handleRevert} disabled={isSaving}>
              Revert to last saved
            </FooterAction>
          ) : null}
        </div>

        <span className="field-class">{attribute.class}</span>
      </footer>
    </article>
  )
}
