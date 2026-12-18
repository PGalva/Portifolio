import { Link } from 'react-router-dom';
import { Dots } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <main id="main" className="wrap main notfound">
      <div className="term">
        <div className="term__bar"><Dots /><span>bash</span></div>
        <div className="term__body">
          <p><span className="c-accent">➜</span> <span className="c-dim">~</span> cd {typeof window !== 'undefined' ? window.location.pathname : ''}</p>
          <p className="c-dim">cd: no such file or directory</p>
        </div>
      </div>
      <h1 className="display center">404</h1>
      <p className="center"><Link to="/" className="btn btn--outline">cd ~ (home)</Link></p>
    </main>
  );
}
