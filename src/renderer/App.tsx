import React from 'react'
import Terminal from './components/Terminal'

const App: React.FC = () => {
  return (
    <div className="app-container">
      <div className="titlebar">
        <span>Terminal</span>
      </div>
      <div className="terminal-container">
        <Terminal />
      </div>
    </div>
  )
}

export default App
