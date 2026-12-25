import { Component } from 'react'
import i18n from '../i18n'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="wrap section text-center">
        <h1 className="h2">{i18n.t('error.crash')}</h1>
        <p className="mt-4 text-ink-soft">{i18n.t('error.crashText')}</p>
        <button type="button" className="btn btn-brand mt-6" onClick={() => window.location.reload()}>{i18n.t('error.reload')}</button>
      </div>
    )
  }
}
