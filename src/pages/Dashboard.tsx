import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Moon, Utensils, Gamepad2, Stethoscope,
  AlertTriangle, Settings, ChevronRight, Heart,
  LogOut, Plus, Shield
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import BottomNav from '@/components/BottomNav';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import MyTherapists from '@/components/MyTherapists';
import MedicationNotifications from '@/components/MedicationNotifications';
import ActivitySuggestions from '@/components/ActivitySuggestions';
import MLInsights from '@/components/MLInsights';
import { cn } from '@/lib/utils';
import { Users, Lightbulb } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, childProfile, logout, userRole } = useAuth();
  const { getEntriesForDate, medications } = useData();

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayEntries = getEntriesForDate(today);

  const quickActions = [
    { icon: Moon, label: t('sleep'), color: 'bg-secondary', path: '/daily-log', type: 'sleep' },
    { icon: Utensils, label: t('food'), color: 'bg-accent', path: '/daily-log', type: 'food' },
    { icon: Gamepad2, label: t('activities'), color: 'bg-info/20', path: '/daily-log', type: 'activity' },
    { icon: Stethoscope, label: t('therapy'), color: 'bg-success/20', path: '/daily-log', type: 'therapy' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="page-container pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Heart className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-bold font-display text-lg text-foreground">
              {t('appName')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {childProfile?.name && `${childProfile.name}'s care`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Admin panel link removed */}
          <button
            onClick={() => navigate('/profile')}
            className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center hover:bg-primary/10 transition-colors"
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={handleLogout}
            className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mb-6">
        <DisclaimerBanner compact />
      </div>

      {/* Medication Notifications Service */}
      <MedicationNotifications />

      {/* ML Insights */}
      <MLInsights />

      {/* Quick Actions */}
      <section className="mb-6">
        <h2 className="section-title">{t('logRoutine')}</h2>
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map(({ icon: Icon, label, color, path }) => (
            <Link
              key={label}
              to={path}
              className="card-elevated p-3 flex flex-col items-center gap-2 hover:scale-[1.02] transition-transform"
            >
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', color)}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-center text-foreground">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Report Sudden Change - Prominent CTA */}
      <section className="mb-6">
        <Link
          to="/behaviors?sudden=true"
          className="block card-elevated p-4 border-2 border-warning/30 bg-warning/5 hover:bg-warning/10 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-warning/20 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-warning" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">{t('reportChange')}</h3>
              <p className="text-sm text-muted-foreground">{t('suddenChange')}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
        </Link>
      </section>

      {/* Today's Overview */}
      <section className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-title mb-0">{t('today')}</h2>
          <span className="text-sm text-muted-foreground">
            {format(new Date(), 'MMM d, yyyy')}
          </span>
        </div>
        <div className="card-elevated p-4">
          {todayEntries.routines.length > 0 || todayEntries.behaviors.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Routine logs</span>
                <span className="font-medium">{todayEntries.routines.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Behavior notes</span>
                <span className="font-medium">{todayEntries.behaviors.length}</span>
              </div>
              <Link
                to="/summary"
                className="flex items-center justify-center gap-2 text-primary text-sm font-medium pt-2"
              >
                {t('todaysSummary')}
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground text-sm mb-3">No entries yet today</p>
              <Link
                to="/daily-log"
                className="inline-flex items-center gap-2 text-primary font-medium text-sm"
              >
                <Plus className="w-4 h-4" />
                Add first entry
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Medication Reminders Preview */}
      <section className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-title mb-0">{t('medications')}</h2>
          <Link to="/medications" className="text-sm text-primary font-medium">
            {t('settings')}
          </Link>
        </div>
        <div className="card-elevated p-4">
          {medications.filter(m => m.enabled).length > 0 ? (
            <div className="space-y-2">
              {medications.filter(m => m.enabled).slice(0, 3).map((med) => (
                <div key={med.id} className="flex items-center justify-between py-2">
                  <span className="font-medium text-sm">{med.name}</span>
                  <span className="text-sm text-muted-foreground">{med.time}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground text-sm mb-3">No medication reminders set</p>
              <Link
                to="/medications"
                className="inline-flex items-center gap-2 text-primary font-medium text-sm"
              >
                <Plus className="w-4 h-4" />
                {t('addMedication')}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* My Therapists Section */}
      <section className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="section-title mb-0">My Therapists</h2>
        </div>
        <div className="card-elevated p-4">
          <MyTherapists />
        </div>
      </section>

      {/* Activity Suggestions Section */}
      {childProfile?.id && (
        <section className="mb-6">
          <div className="card-elevated p-4">
            <ActivitySuggestions childId={childProfile.id} readOnly />
          </div>
        </section>
      )}

      <BottomNav />
    </div>
  );
};

export default Dashboard;
