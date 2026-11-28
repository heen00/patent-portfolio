import { profile } from '../../data/profile';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <span>
        © {new Date().getFullYear()} {profile.name}
      </span>
      <span>{profile.role}</span>
    </footer>
  );
}
