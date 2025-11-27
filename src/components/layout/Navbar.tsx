import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, User, Shield, FileText, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NotificationBell } from '@/components/NotificationBell';
import cropGuardLogo from '@/assets/cropguard-logo.png';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <Link to="/" className="flex items-center space-x-2">
            <img src={cropGuardLogo} alt="CropGuard Logo" className="h-8 w-8" />
            <span className="text-xl font-bold text-foreground">CropGuard</span>
          </Link>

          {/* Navigation Links */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center space-x-6">
              <Link
                to="/dashboard"
                className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <Home className="h-4 w-4" />
                <span>{t('Dashboard')}</span>
              </Link>

              {!isAdmin && (
                <Link
                  to="/claims"
                  className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  <span>{t('Claims')}</span>
                </Link>
              )}

              {!isAdmin && (
                <Link
                  to="/farm-check"
                  className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  <span>{t('FarmCheck')}</span>
                </Link>
              )}

              {!isAdmin && (
                <Link
                  to="/farmer/policies"
                  className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Shield className="h-4 w-4" />
                  <span>{t('MyPolicies')}</span>
                </Link>
              )}

              <Link
                to="/policies"
                className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <Shield className="h-4 w-4" />
                  <span>{t('Policies')}</span>
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  <User className="h-4 w-4" />
                  <span>{t('Admin')}</span>
                </Link>
              )}
            </div>
          )}

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {/* Language selector */}
            <div>
              {/** use react-i18next */}
              <LanguageSelector />
            </div>
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <NotificationBell />
                <span className="text-sm text-muted-foreground">
                  {t('Welcome', { name: user?.first_name || '' })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="flex items-center space-x-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t('Logout')}</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login">
                  <Button variant="ghost">{t('Login')}</Button>
                </Link>
                <Link to="/register">
                  <Button>{t('Register')}</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const LanguageSelector: React.FC = () => {
  const { i18n } = useTranslation();
  return (
    <select
      value={i18n.language}
      onChange={(e) => i18n.changeLanguage(e.target.value)}
      className="text-sm border rounded px-2 py-1 bg-card"
      aria-label="Select language"
    >
      <option value="en">English</option>
      <option value="hi">हिन्दी</option>
      <option value="mr">मराठी</option>
    </select>
  );
};

export default Navbar;