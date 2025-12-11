import Router from 'preact-router';
import { CheckIn } from './pages/CheckIn';
import { Admin } from './pages/Admin';

export const App = () => {
  return (
    <Router>
      <CheckIn path="/" />
      <Admin path="/admin" />
    </Router>
  );
};

