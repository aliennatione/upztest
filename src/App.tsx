import React from 'react';
import InputView from './components/InputView';
import EditorView from './components/EditorView';
import AIActionPanel from './components/AIActionPanel';
import './App.css'; // We will create this file for basic styling

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>AI Project Builder</h1>
      </header>
      <div className="main-layout">
        <div className="left-panel">
          <InputView />
          <AIActionPanel />
        </div>
        <div className="right-panel">
          <EditorView />
        </div>
      </div>
    </div>
  );
}

export default App;
