import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import SearchPage from './pages/SearchPage'
import ChatPage from './pages/ChatPage'
import TherapeuticPage from './pages/TherapeuticPage'
import PathogenPage from './pages/PathogenPage'

export default function App() {
  const [page, setPage] = useState('search')

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar active={page} onNavigate={setPage} />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {page === 'search' && <SearchPage />}
        {page === 'therapeutic' && <TherapeuticPage />}
        {page === 'pathogen' && <PathogenPage />}
        {page === 'chat' && <ChatPage />}
      </main>
    </div>
  )
}