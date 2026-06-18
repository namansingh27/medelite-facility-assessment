import { Sun, Moon, House } from 'lucide-react'
import styles from './Topbar.module.css'

export default function Topbar({ isLive, state, theme, onToggleTheme, onReset }) {
  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <button className={styles.brand} onClick={onReset} aria-label="Go to home">
          <div className={styles.logoMark}>I</div>
          <div>
            <div className={styles.brandSub}>INFINITE — Managed by MEDELITE</div>
            <div className={styles.brandTitle}>FACILITY ASSESSMENT SNAPSHOT</div>
          </div>
        </button>
        <div className={styles.right}>
          <button
            className={styles.themeToggle}
            onClick={onReset}
            aria-label="Go to home"
          >
            <House size={15} />
          </button>
          <button
            className={styles.themeToggle}
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark'
              ? <Sun  size={15} />
              : <Moon size={15} />
            }
          </button>
          <div className={styles.divider} />
          <span className={`${styles.dot} ${isLive ? styles.dotLive : ''}`} />
          {isLive && state && (
            <span className={styles.stateTag}>{state}</span>
          )}
          <span className={styles.liveText}>
            {isLive ? 'CMS Live Data' : 'Awaiting lookup'}
          </span>
        </div>
      </div>
    </header>
  )
}
