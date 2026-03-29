
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { mlService } from '@/lib/ml';
import { Card } from '@/components/ui/card';
import { Sparkles, Brain, Activity, TrendingUp, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const MLInsights = () => {
    const { childProfile } = useAuth();
    const { routineEntries, behaviorEntries, isLoading: isDataLoading } = useData();

    const [status, setStatus] = useState<'idle' | 'initializing' | 'ready' | 'error' | 'offline'>('idle');
    const [baseline, setBaseline] = useState<any>(null);
    const [forecast, setForecast] = useState<any>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        if (!childProfile || isDataLoading) return;

        // Only initialize if we have some data
        if (routineEntries.length === 0 && behaviorEntries.length === 0) {
            setStatus('idle');
            return;
        }

        const initML = async () => {
            setStatus('initializing');
            try {
                // Check health first to avoid long timeouts if offline
                const health = await mlService.healthCheck();
                if (!health) {
                    setStatus('offline');
                    return;
                }

                // Initialize Pipeline
                const initRes = await mlService.initializeChildRaw(
                    childProfile.id,
                    routineEntries,
                    behaviorEntries
                );

                if (initRes.status === 'error') {
                    throw new Error(initRes.message);
                }

                // Fetch Baseline
                if (initRes.baseline) {
                    setBaseline(initRes.baseline);
                }

                // Generate Forecast (if enough data)
                try {
                    // Need to transform data for forecast, but let's try just getting baseline first
                    // Forecast endpoint requires historical data in specific format.
                    // For now, let's just show baseline info.
                } catch (e) {
                    console.warn("Forecast failed", e);
                }

                setStatus('ready');
            } catch (err: any) {
                console.error("ML Init Error:", err);
                setStatus('error');
                setErrorMsg(err.message || "Failed to connect to ML engine");
            }
        };

        initML();
    }, [childProfile, isDataLoading, routineEntries.length, behaviorEntries.length]);

    if (status === 'idle' || status === 'offline') return null; // Don't show if no data or offline

    return (
        <section className="mb-6 space-y-4">
            <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-lg">Behavioral Intelligence</h2>
            </div>

            {status === 'initializing' && (
                <Card className="p-4 border-dashed border-primary/20 bg-primary/5 animate-pulse">
                    <div className="flex items-center gap-3 text-sm text-primary">
                        <Brain className="w-4 h-4 animate-bounce" />
                        Analyzing behavioral patterns...
                    </div>
                </Card>
            )}

            {status === 'error' && (
                <Card className="p-4 border-destructive/20 bg-destructive/5">
                    <div className="flex items-center gap-3 text-sm text-destructive">
                        <AlertTriangle className="w-4 h-4" />
                        {errorMsg}
                    </div>
                </Card>
            )}

            {status === 'ready' && baseline && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4 bg-gradient-to-br from-card to-accent/5 border-border/50">
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Activity className="w-4 h-4 text-primary" />
                                <h3 className="font-medium text-sm">Personalized Baseline</h3>
                            </div>
                            <span className="text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded-full">
                                {baseline.confidence > 0.7 ? 'High Confidence' : 'Building Pattern'}
                            </span>
                        </div>

                        <div className="space-y-3 mt-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Sleep Pattern</span>
                                <span className="font-medium">{baseline.baseline_sleep.toFixed(1)} hrs</span>
                            </div>
                            <div className="h-2 bg-secondary/30 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary/50 rounded-full"
                                    style={{ width: `${(baseline.baseline_sleep / 12) * 100}%` }}
                                />
                            </div>

                            <div className="flex justify-between text-sm pt-1">
                                <span className="text-muted-foreground">Avg. Calmness</span>
                                <span className="font-medium">{(baseline.baseline_behaviour * 100).toFixed(0)}%</span>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-gradient-to-br from-card to-secondary/5 border-border/50">
                        <div className="flex items-center gap-2 mb-3">
                            <TrendingUp className="w-4 h-4 text-green-500" />
                            <h3 className="font-medium text-sm">Pattern Analysis</h3>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Based on {baseline.data_points_used} days of data, typical behavior patterns are established.
                            Any significant deviation will trigger a smart alert.
                        </p>
                    </Card>
                </div>
            )}
        </section>
    );
};

export default MLInsights;
