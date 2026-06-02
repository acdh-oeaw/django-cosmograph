import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'


const container = document.getElementById('cosmograph-root')

if (container) {
  // Only render from this entry when the container is empty. The
  // production build of the Cosmograph bundle may auto-render itself
  // into the same DOM node — avoid double-mounting.
  if (!container.hasChildNodes() || container.children.length === 0) {
    let nodes = []
    let links = []
    let params = {}
    let legend = {}
    try {
      nodes = JSON.parse(container.dataset.nodes || '[]')
    } catch (e) {
      console.warn('Failed to parse nodes dataset', e)
    }
    try {
      links = JSON.parse(container.dataset.links || '[]')
    } catch (e) {
      console.warn('Failed to parse links dataset', e)
    }
    try {
      params = JSON.parse(container.getAttribute('params') || '{}')
    } catch (e) {
      console.warn('Failed to parse params attribute', e)
    }
    try {
      legend = JSON.parse(container.getAttribute('legend') || '{}')
    } catch (e) {
      console.warn('Failed to parse legend attribute', e)
    }

    const graphData = { nodes, links }

    ReactDOM.createRoot(container).render(
      <App data={graphData} params={params} legend={legend} />
    )
  }
}
