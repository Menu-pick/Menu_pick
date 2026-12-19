import { BrowserRouter, Route, Routes } from 'react-router'
import SplashPage from '../pages/Splash/SplashPage'
import HomePage from '../pages/Home/HomePage'
import RoomSelectPage from '../pages/Room/RoomSelectPage'
import RoomCodePage from '../pages/Room/RoomCodePage'
import CreateRoomPage from '../pages/Room/CreateRoomPage'
import JoinRoomPage from '../pages/Room/JoinRoomPage'
import WaitingRoomPage from '../pages/Room/WaitingRoomPage'
import RoomDetailPage from '../pages/Room/RoomDetailPage'
import RoomSettingsPage from '../pages/Room/RoomSettingsPage'
import RoulettePage from '../pages/Vote/RoulettePage'
import VotingPage from '../pages/Vote/VotingPage'
import VoteResultPage from '../pages/Vote/VoteResultPage'
import SelectionCompletePage from '../pages/Complete/SelectionCompletePage'
import HistoryPage from '../pages/History/HistoryPage'
import ErrorPage from '../pages/Error/ErrorPage'
import RoomBoundary from '../features/room/RoomBoundary'
import RoomRouletteBoundary from '../features/room/RoomRouletteBoundary'
import MealApiBoundary from '../features/meal/MealApiBoundary'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/share" element={<SelectionCompletePage publicShare />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/room/select" element={<RoomSelectPage />} />
        <Route path="/room/select/code" element={<RoomCodePage />} />
        <Route path="/room/create" element={<CreateRoomPage />} />
        <Route path="/room/join" element={<JoinRoomPage />} />
        <Route path="/room/:roomId" element={<RoomBoundary />}>
          <Route index element={<RoomDetailPage />} />
          <Route path="waiting" element={<WaitingRoomPage />} />
          <Route path="settings" element={<RoomSettingsPage />} />
          <Route element={<RoomRouletteBoundary />}>
            <Route path="roulette" element={<RoulettePage />} />
          </Route>
          <Route element={<MealApiBoundary />}>
            <Route path="vote" element={<VotingPage />} />
            <Route path="result" element={<VoteResultPage />} />
            <Route path="result/tie" element={<VoteResultPage tieResult />} />
            <Route path="complete" element={<SelectionCompletePage />} />
          </Route>
          <Route path="history" element={<HistoryPage />} />
        </Route>
        <Route path="/error/:code" element={<ErrorPage />} />
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </BrowserRouter>
  )
}
