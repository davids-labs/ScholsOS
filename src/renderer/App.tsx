import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import Dashboard from './routes/Dashboard'
import Papers from './routes/Papers'
import Topics from './routes/Topics'
import Drills from './routes/Drills'
import Errors from './routes/Errors'
import Materials from './routes/Materials'
import Progress from './routes/Progress'
import Settings from './routes/Settings'
import Questions from './routes/Questions'
import Onboarding from './routes/Onboarding'
import ReattemptQueue from './routes/ReattemptQueue'
import Calendar from './routes/Calendar'
import QuestionPage from './routes/QuestionPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/arena" element={<Dashboard />} />
        <Route path="/dashboard" element={<Navigate to="/" replace />} />
        <Route path="/my-day" element={<Navigate to="/" replace />} />
        <Route path="/papers" element={<Papers />} />
        <Route path="/papers/:paperNumber" element={<Papers />} />
        <Route path="/papers/:paperNumber/:subjectId" element={<Papers />} />
        <Route path="/papers/:paperNumber/:subjectId/:sourceType" element={<Papers />} />
        <Route path="/papers/:paperNumber/:subjectId/:sourceType/:yearOrCollection" element={<Papers />} />
        <Route path="/topics" element={<Topics />} />
        <Route path="/topics/:topicId" element={<Topics />} />
        <Route path="/questions" element={<Questions />} />
        <Route path="/questions/:questionId" element={<QuestionPage />} />
        <Route path="/question-bank" element={<Questions />} />
        <Route path="/drills" element={<Drills />} />
        <Route path="/reattempts" element={<ReattemptQueue />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/plan" element={<Calendar />} />
        <Route path="/materials" element={<Materials />} />
        <Route path="/errors" element={<Errors />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/analytics" element={<Progress />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/triage" element={<Navigate to="/onboarding" replace />} />
        <Route path="/inbox" element={<Navigate to="/papers" replace />} />
        <Route path="/sessions" element={<Navigate to="/" replace />} />
        <Route path="/now-playing" element={<Navigate to="/" replace />} />
        <Route path="/founding-docs" element={<Navigate to="/settings" replace />} />
        <Route path="/codebase" element={<Navigate to="/settings" replace />} />
      </Route>
    </Routes>
  )
}
