import Router from './app/router';
import Notifications from './components/Notifications';
import MobileWarning from './components/MobileWarning';

function App() {
  return (
    <>
      <MobileWarning />
      <Notifications />
      <Router />
    </>
  );
}

export default App;
