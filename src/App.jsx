
import { useState, useEffect } from 'react';
import {
  ScanFace,
  Camera,
  Image as ImageIcon,
  LayoutDashboard,
  Sparkles,
  Menu,
  X,
  CircleHelp
} from 'lucide-react';

import { loadModel } from './utils/modelHelper';
import ImageUpload from './ImageUpload';
import LiveWebcam from './LiveWebcam';
import CaptureImage from './CaptureImage';
import './App.css';

function App() {
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState('Initializing AI...');
  const [activeTab, setActiveTab] = useState('webcam');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const loadedSession = await loadModel();
        setSession(loadedSession);
        setStatus('System Online');
      } catch (error) {
        setStatus('System Error');
      }
    }

    init();
  }, []);

  const changeTab = (tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const getTabTitle = () => {
    if (activeTab === 'webcam') return 'Live Detection';
    if (activeTab === 'upload') return 'Image Analysis';
    if (activeTab === 'capture') return 'Capture Image';
    return 'Dashboard';
  };

  return (
    <div className="app-container">

      {/* Mobile Header */}
      <header className="mobile-header">
        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className="mobile-brand">
          <ScanFace size={24} />
          <span>BoisonFace <b>AI</b></span>
        </div>

        <span className={`status-dot ${session ? 'online' : 'offline'}`} />
      </header>

      {/* Sidebar */}
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>

        <div className="sidebar-brand">
          <div className="brand-mark">
            <ScanFace size={27} />
          </div>

          <div className="brand-text">
            <h1>BoisonFace <span>AI</span></h1>
            <p>Face Intelligence</p>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-menu">

          <button
            className={`sidebar-item ${activeTab === 'webcam' ? 'active' : ''}`}
            onClick={() => changeTab('webcam')}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className={`sidebar-item ${activeTab === 'webcam' ? 'active' : ''}`}
            onClick={() => changeTab('webcam')}
          >
            <Camera size={19} />
            <span>Live Detection</span>
          </button>

          <button
            className={`sidebar-item ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => changeTab('upload')}
          >
            <ImageIcon size={19} />
            <span>Image Analysis</span>
          </button>

          <button
            className={`sidebar-item ${activeTab === 'capture' ? 'active' : ''}`}
            onClick={() => changeTab('capture')}
          >
            <ScanFace size={19} />
            <span>Capture Image</span>
          </button>

        </nav>

        <div className="sidebar-divider" />

        <div className="sidebar-label">SYSTEM</div>

        <div className="sidebar-system-card">
          <div className="sidebar-system-icon">
            <Sparkles size={17} />
          </div>

          <div>
            <p>AI Model Status</p>
            <span className="sidebar-status">
              <span className={`status-dot ${session ? 'online' : 'offline'}`} />
              {status}
            </span>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <CircleHelp size={18} />
            <span>Personal Face Detection</span>
          </div>

          <div className="sidebar-footer">
            <span className="footer-dot orange" />
            <span className="footer-dot blue" />
            <span className="footer-dot lime" />
            <span className="footer-dot pink" />

            <p>Powered by BoisonTech</p>
          </div>
        </div>

      </aside>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="main-content">

        <div className="topbar">
          <div className="topbar-breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{getTabTitle()}</strong>
          </div>

          <div className="topbar-status">
            <span className={`status-dot ${session ? 'online' : 'offline'}`} />
            <span>{status}</span>
          </div>
        </div>

        <div className="content-area">

          {/* Dashboard Welcome */}
          <section className="welcome-banner">
            <div className="welcome-copy">
              <div className="welcome-eyebrow">
                <Sparkles size={14} />
                INTELLIGENT FACE RECOGNITION
              </div>

              <h2>
                Your AI Detection <span>Workspace</span>
              </h2>

              <p>
                Detect Paul Boison using a trained computer vision model.
                Analyze images or start real-time camera detection.
              </p>
            </div>

            <div className="welcome-art">
              <div className="art-circle art-circle-one" />
              <div className="art-circle art-circle-two" />
              <ScanFace size={64} strokeWidth={1.4} />
              <span className="art-sparkle sparkle-one">✦</span>
              <span className="art-sparkle sparkle-two">✧</span>
            </div>
          </section>

          {/* Centered Tabs */}
          <div className="workspace-switcher">

            <button
              className={`workspace-tab ${activeTab === 'webcam' ? 'active webcam-tab' : ''}`}
              onClick={() => changeTab('webcam')}
            >
              <Camera size={19} />
              <span>Live Webcam</span>
              {activeTab === 'webcam' && <span className="tab-indicator" />}
            </button>

            <button
              className={`workspace-tab ${activeTab === 'upload' ? 'active upload-tab' : ''}`}
              onClick={() => changeTab('upload')}
            >
              <ImageIcon size={19} />
              <span>Image Analysis</span>
              {activeTab === 'upload' && <span className="tab-indicator" />}
            </button>

            <button
              className={`workspace-tab ${activeTab === 'capture' ? 'active capture-tab' : ''}`}
              onClick={() => changeTab('capture')}
            >
              <ScanFace size={19} />
              <span>Capture Image</span>
              {activeTab === 'capture' && <span className="tab-indicator" />}
            </button>

          </div>

          {/* Application Workspace */}
          <section className="workspace-card">

            {activeTab === 'webcam' && (
              <LiveWebcam session={session} />
            )}

            {activeTab === 'upload' && (
              <ImageUpload session={session} />
            )}

            {activeTab === 'capture' && (
              <CaptureImage session={session} />
            )}

          </section>

          {/* Footer */}
          <footer className="main-footer">
            <p>
              <ScanFace size={15} />
              BoisonFace AI
            </p>

            <span>Personal AI Face Detection System</span>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
