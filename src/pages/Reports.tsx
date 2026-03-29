import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { format, subDays, parseISO } from 'date-fns';
import {
  ChevronLeft, Calendar, Download, Share2, TrendingUp,
  BarChart3, Lightbulb, FileText, ExternalLink, Copy, Check
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { createSharedReport } from '@/lib/therapistApi';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/BottomNav';
import DisclaimerBanner from '@/components/DisclaimerBanner';
import ConfidenceBadge from '@/components/ConfidenceBadge';
import { InsightCard, CorrelationCard } from '@/components/InsightCard';
import { generateBehavioralReport, generateShareToken, BehavioralReport } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const Reports = () => {
  const { t } = useLanguage();
  const { user, childProfile } = useAuth();
  const { routineEntries, behaviorEntries, isLoading } = useData();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 14), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd'),
  });
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'correlations' | 'daily'>('overview');
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Generate report based on date range
  const report = useMemo(() => {
    return generateBehavioralReport(routineEntries, behaviorEntries, dateRange.start, dateRange.end);
  }, [routineEntries, behaviorEntries, dateRange]);

  const handleExport = () => {
    const reportData = {
      ...report,
      childName: childProfile?.name || 'Child',
      exportedAt: new Date().toISOString(),
      disclaimer: t('disclaimer'),
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `autism-care-report-${dateRange.start}-to-${dateRange.end}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Report Exported',
      description: 'Your behavioral report has been downloaded.',
    });
  };

  const handleShare = async () => {
    if (!user || !childProfile) return;
    const token = generateShareToken();
    try {
      await createSharedReport({
        child_id: childProfile.id || null,
        share_token: token,
        report_type: 'behavioral',
        date_range_start: dateRange.start,
        date_range_end: dateRange.end,
        report_data: {
          ...report,
          childName: childProfile?.name,
          sharedAt: new Date().toISOString(),
        },
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });

      // Also save to localStorage for fallback offline viewing
      localStorage.setItem(`shared-report-${token}`, JSON.stringify({
        ...report,
        childName: childProfile?.name,
        sharedAt: new Date().toISOString(),
      }));

      const link = `${window.location.origin}/shared-report/${token}`;
      setShareLink(link);
      toast({
        title: 'Report Shared',
        description: 'Share this link with your therapist for read-only access.',
      });
    } catch (err) {
      console.error('Error sharing report:', err);
      toast({
        title: 'Error',
        description: 'Failed to generate share link. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleCopyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: 'Link Copied',
        description: 'Share this link with your therapist for read-only access.',
      });
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'trends', label: 'Trends', icon: TrendingUp },
    { id: 'correlations', label: 'Patterns', icon: Lightbulb },
    { id: 'daily', label: 'Daily', icon: FileText },
  ] as const;

  const emotionLabels: Record<string, string> = {
    happy: '😊 Happy',
    calm: '😌 Calm',
    anxious: '😰 Anxious',
    upset: '😠 Upset',
  };

  return (
    <div className="page-container pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard" className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold font-display">Behavioral Reports</h1>
          <p className="text-sm text-muted-foreground">
            {childProfile?.name ? `${childProfile.name}'s` : "Your child's"} insights
          </p>
        </div>
        <ConfidenceBadge 
          level={report.overallConfidence} 
          explanation={`Based on ${report.baseline.dataPoints} data points`}
        />
      </div>

      {isLoading && (
        <div className="card-elevated p-5 mb-6">
          <p className="text-sm text-muted-foreground">Loading your entries…</p>
        </div>
      )}

      {/* Date Range Selector */}
      <div className="card-elevated p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Date Range</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">From</label>
            <Input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="input-calm text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">To</label>
            <Input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="input-calm text-sm"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 mb-6">
        <Button onClick={handleExport} variant="outline" className="flex-1">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
        <Button onClick={handleShare} variant="outline" className="flex-1">
          <Share2 className="w-4 h-4 mr-2" />
          Share with Therapist
        </Button>
      </div>

      {!isLoading && report.baseline.dataPoints === 0 && (
        <div className="card-elevated p-5 mb-6 border-2 border-warning/20 bg-warning/5">
          <p className="text-sm font-medium mb-2">No data found in this date range</p>
          <p className="text-sm text-muted-foreground">
            Start logging routines and behaviors in the app and they will appear here.
          </p>
        </div>
      )}

      {/* Share Link Display */}
      {shareLink && (
        <div className="card-elevated p-4 mb-6 border-2 border-primary/20 bg-primary/5">
          <p className="text-sm font-medium mb-2">Shareable Link (Read-Only)</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-xs bg-background p-2 rounded-lg truncate">
              {shareLink}
            </code>
            <Button size="sm" variant="ghost" onClick={handleCopyLink}>
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Therapists can view this report but cannot edit or access other data.
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 p-1 bg-muted/50 rounded-xl">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5',
              activeTab === id
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-4 animate-fade-in">
          {/* Baseline Summary */}
          <div className="card-elevated p-5">
            <h3 className="font-semibold mb-4">Behavioral Baseline</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-primary">{report.baseline.dataPoints}</p>
                <p className="text-xs text-muted-foreground">Total Data Points</p>
              </div>
              <div className="bg-muted/30 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-secondary-foreground">
                  {report.dailySummaries.filter(d => d.routineCount > 0 || d.behaviorCount > 0).length}
                </p>
                <p className="text-xs text-muted-foreground">Days with Entries</p>
              </div>
            </div>
            
            {report.baseline.dominantEmotions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground mb-2">Most observed emotions:</p>
                <div className="flex flex-wrap gap-2">
                  {report.baseline.dominantEmotions.map((emotion) => (
                    <span key={emotion} className="px-3 py-1 bg-secondary rounded-full text-sm">
                      {emotionLabels[emotion] || emotion}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Insights */}
          {report.insights.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Key Insights</h3>
              <div className="space-y-3">
                {report.insights.map((insight, i) => (
                  <InsightCard key={i} insight={insight} />
                ))}
              </div>
            </div>
          )}

          {/* Deviations */}
          {report.deviations.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Recent Changes Detected</h3>
              <div className="space-y-2">
                {report.deviations.map((deviation, i) => (
                  <div key={i} className={cn(
                    'card-elevated p-4',
                    deviation.severity === 'notable' && 'border-warning/30 bg-warning/5'
                  )}>
                    <p className="font-medium text-sm">{deviation.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">{deviation.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {report.baseline.dataPoints < 10 && (
            <div className="card-elevated p-4 border-2 border-info/20 bg-info/5">
              <p className="text-sm">
                <strong>Building your baseline:</strong> Continue logging daily routines and behaviors. 
                More data means more accurate and personalized insights.
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'trends' && (
        <div className="space-y-4 animate-fade-in">
          <div className="card-elevated p-5">
            <h3 className="font-semibold mb-4">Behavior Intensity Trend</h3>
            <div className="space-y-2">
              {report.dailySummaries.slice(-7).map((day) => (
                <div key={day.date} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-16">
                    {format(parseISO(day.date), 'MMM d')}
                  </span>
                  <div className="flex-1 h-6 bg-muted/30 rounded-full overflow-hidden">
                    {day.avgIntensity !== null && (
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          day.avgIntensity <= 1.5 ? 'bg-success' :
                          day.avgIntensity <= 2.5 ? 'bg-warning' : 'bg-destructive'
                        )}
                        style={{ width: `${(day.avgIntensity / 3) * 100}%` }}
                      />
                    )}
                  </div>
                  <span className="text-xs font-medium w-16 text-right">
                    {day.dominantEmotion ? emotionLabels[day.dominantEmotion] || day.dominantEmotion : '-'}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Based on {childProfile?.name || "your child"}'s own historical patterns, not external comparisons.
            </p>
          </div>

          {/* Routine Frequency */}
          <div className="card-elevated p-5">
            <h3 className="font-semibold mb-4">Routine Logging Frequency</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-secondary/50 rounded-xl">
                <p className="text-lg font-bold">{report.baseline.avgSleepEntries.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Sleep/day</p>
              </div>
              <div className="text-center p-3 bg-accent/50 rounded-xl">
                <p className="text-lg font-bold">{report.baseline.avgFoodEntries.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Food/day</p>
              </div>
              <div className="text-center p-3 bg-info/10 rounded-xl">
                <p className="text-lg font-bold">{report.baseline.avgActivityEntries.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Activities/day</p>
              </div>
              <div className="text-center p-3 bg-success/10 rounded-xl">
                <p className="text-lg font-bold">{report.baseline.avgTherapyEntries.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Therapy/day</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'correlations' && (
        <div className="space-y-4 animate-fade-in">
          <p className="text-sm text-muted-foreground">
            Patterns between routines and behaviors, based on {childProfile?.name || "your child"}'s own data.
          </p>
          
          {report.correlations.length > 0 ? (
            report.correlations.map((correlation, i) => (
              <CorrelationCard key={i} correlation={correlation} />
            ))
          ) : (
            <div className="card-elevated p-6 text-center">
              <p className="text-muted-foreground">
                More data needed to identify patterns. Continue logging for at least 2 weeks.
              </p>
            </div>
          )}

          <DisclaimerBanner />
        </div>
      )}

      {activeTab === 'daily' && (
        <div className="space-y-3 animate-fade-in">
          {report.dailySummaries.length > 0 ? (
            report.dailySummaries.slice().reverse().map((day) => (
              <div key={day.date} className="card-elevated p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{format(parseISO(day.date), 'EEEE, MMM d')}</span>
                  {day.dominantEmotion && (
                    <span className="text-sm">{emotionLabels[day.dominantEmotion] || day.dominantEmotion}</span>
                  )}
                </div>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span>{day.routineCount} routines</span>
                  <span>{day.behaviorCount} behaviors</span>
                  {day.routineTypes.length > 0 && (
                    <span className="capitalize">{day.routineTypes.join(', ')}</span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="card-elevated p-6 text-center">
              <p className="text-muted-foreground">No entries in this date range.</p>
            </div>
          )}
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default Reports;
