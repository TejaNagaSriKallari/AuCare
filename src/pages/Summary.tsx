import React from 'react';
import { Link } from 'react-router-dom';
import { format, subDays } from 'date-fns';
import { ChevronLeft, Sun, Moon, Heart, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import BottomNav from '@/components/BottomNav';
import DisclaimerBanner from '@/components/DisclaimerBanner';

const Summary = () => {
  const { t } = useLanguage();
  const { childProfile } = useAuth();
  const { routineEntries, behaviorEntries } = useData();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayRoutines = routineEntries.filter(e => e.date === today);
  const todayBehaviors = behaviorEntries.filter(e => e.date === today);
  
  const weekEntries = routineEntries.filter(e => {
    const entryDate = new Date(e.date);
    const weekAgo = subDays(new Date(), 7);
    return entryDate >= weekAgo;
  });

  return (
    <div className="page-container pb-24">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard" className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold font-display">{t('dailySummary')}</h1>
      </div>

      {/* Today's Summary Card */}
      <div className="card-elevated p-5 mb-6 bg-gradient-to-br from-primary/5 to-secondary/10">
        <div className="flex items-center gap-3 mb-4">
          <Sun className="w-6 h-6 text-primary" />
          <h2 className="font-semibold">{t('todaysSummary')}</h2>
          <span className="ml-auto text-sm text-muted-foreground">{format(new Date(), 'MMM d')}</span>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-background/80 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-primary">{todayRoutines.length}</p>
            <p className="text-xs text-muted-foreground">Routine logs</p>
          </div>
          <div className="bg-background/80 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-secondary-foreground">{todayBehaviors.length}</p>
            <p className="text-xs text-muted-foreground">Behavior notes</p>
          </div>
        </div>

        {todayRoutines.length > 0 && (
          <div className="bg-background/80 rounded-xl p-3">
            <p className="text-sm text-muted-foreground mb-1">Activities today:</p>
            <p className="text-sm font-medium">
              {[...new Set(todayRoutines.map(r => r.type))].join(', ')}
            </p>
          </div>
        )}
      </div>

      {/* Positive Note */}
      <div className="card-elevated p-5 mb-6 border-2 border-success/20 bg-success/5">
        <div className="flex items-start gap-3">
          <Heart className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-success mb-1">{t('positiveNotes')}</h3>
            <p className="text-sm">
              {childProfile?.name ? `${childProfile.name} is` : "Your child is"} making progress every day. 
              Your consistent care and attention make a real difference. Keep going! 💚
            </p>
          </div>
        </div>
      </div>

      {/* Weekly Overview */}
      <div className="card-elevated p-5 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-5 h-5 text-info" />
          <h2 className="font-semibold">{t('weeklyOverview')}</h2>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total routine logs</span>
            <span className="font-medium">{weekEntries.length}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Sleep logs</span>
            <span className="font-medium">{weekEntries.filter(e => e.type === 'sleep').length}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Therapy sessions</span>
            <span className="font-medium">{weekEntries.filter(e => e.type === 'therapy').length}</span>
          </div>
        </div>
      </div>

      <DisclaimerBanner />
      <BottomNav />
    </div>
  );
};

export default Summary;
