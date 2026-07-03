'use client';

import { useState, useEffect, useRef } from 'react';
import styles from './page.module.css';

interface InferenceData {
    type: string;
    label: string;
    index: number;
    confidence: number;
    timestamp: string;
}

interface ActivityStats {
    [key: string]: number;
}

interface ExerciseSession {
    exercise: string;
    score: number;
    stars: number;
    timestamp: string;
    avgConfidence: number;
}

interface ExerciseStats {
    totalSessions: number;
    totalScore: number;
    bestScore: number;
    averageStars: number;
}

export default function Home() {
    const [isConnected, setIsConnected] = useState(false);
    const [wsUrl, setWsUrl] = useState('ws://192.168.4.1/ws');
    const [currentActivity, setCurrentActivity] = useState<InferenceData | null>(null);
    const [activityHistory, setActivityHistory] = useState<InferenceData[]>([]);
    const [activityStats, setActivityStats] = useState<ActivityStats>({});
    const [totalInferences, setTotalInferences] = useState(0);
    const [error, setError] = useState<string>('');
    const eventSourceRef = useRef<EventSource | null>(null);

    // Gamification state
    const [exerciseMode, setExerciseMode] = useState(false);
    const [targetExercise, setTargetExercise] = useState<string>('');
    const [exerciseTimer, setExerciseTimer] = useState(60);
    const [currentScore, setCurrentScore] = useState(0);
    const [totalScore, setTotalScore] = useState(0);
    const [starRating, setStarRating] = useState(0);
    const [exerciseHistory, setExerciseHistory] = useState<ExerciseSession[]>([]);
    const [confidenceReadings, setConfidenceReadings] = useState<number[]>([]);
    const [showSummary, setShowSummary] = useState(false);
    const [lastSession, setLastSession] = useState<ExerciseSession | null>(null);
    const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Refs to avoid stale closures in WebSocket callback
    const exerciseModeRef = useRef(exerciseMode);
    const targetExerciseRef = useRef(targetExercise);
    const confidenceReadingsRef = useRef(confidenceReadings);

    useEffect(() => {
        exerciseModeRef.current = exerciseMode;
    }, [exerciseMode]);

    useEffect(() => {
        targetExerciseRef.current = targetExercise;
    }, [targetExercise]);

    useEffect(() => {
        confidenceReadingsRef.current = confidenceReadings;
    }, [confidenceReadings]);

    const connectWebSocket = async () => {
        try {
            setError('');

            const response = await fetch('/api/ws', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'connect', url: wsUrl })
            });

            if (!response.ok) {
                throw new Error('Failed to initiate connection');
            }

            const eventSource = new EventSource('/api/ws');

            eventSource.onopen = () => {
                console.log('Connected to API');
                setIsConnected(true);
                setError('');
            };

            eventSource.onmessage = (event) => {
                console.log('Received:', event.data);

                try {
                    const data = JSON.parse(event.data);

                    if (data.type === 'inference') {
                        const activityMap: { [key: string]: string } = {
                            '1': 'walking upstairs',
                            '2': 'walking downstairs',
                            '3': 'walking',
                            '4': 'sitting',
                            '5': 'standing',
                            '6': 'jogging'
                        };

                        const labelStr = String(data.label).trim();
                        const mappedLabel = activityMap[labelStr] || labelStr;

                        const inferenceData: InferenceData = {
                            type: data.type,
                            label: mappedLabel,
                            index: data.index,
                            confidence: data.confidence,
                            timestamp: new Date().toLocaleTimeString()
                        };

                        setCurrentActivity(inferenceData);
                        setActivityHistory(prev => [inferenceData, ...prev].slice(0, 100));
                        setTotalInferences(prev => prev + 1);

                        setActivityStats(prev => ({
                            ...prev,
                            [mappedLabel]: (prev[mappedLabel] || 0) + 1
                        }));

                        // Track confidence for exercise scoring
                        if (exerciseModeRef.current && mappedLabel === targetExerciseRef.current) {
                            setConfidenceReadings(prev => [...prev, data.confidence]);
                        }
                    } else if (data.type === 'error') {
                        setError(data.message);
                    } else if (data.type === 'esp32_connected') {
                        console.log('ESP32 connected');
                    } else if (data.type === 'esp32_disconnected') {
                        setError('ESP32 disconnected');
                    }
                } catch (e) {
                    console.error('Failed to parse message:', e);
                }
            };

            eventSource.onerror = (error) => {
                console.error('EventSource Error:', error);
                setError('Connection error');
                setIsConnected(false);
                eventSource.close();
            };

            eventSourceRef.current = eventSource;
        } catch (err) {
            setError('Failed to connect');
            console.error(err);
        }
    };

    const disconnectWebSocket = async () => {
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
        }

        await fetch('/api/ws', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'disconnect' })
        });

        setIsConnected(false);
    };

    const clearHistory = () => {
        setActivityHistory([]);
        setActivityStats({});
        setTotalInferences(0);
    };

    // Gamification functions
    const getStarRating = (points: number): number => {
        if (points >= 1000) return 5;
        if (points >= 750) return 4;
        if (points >= 500) return 3;
        if (points >= 250) return 2;
        return 1;
    };

    const calculateScore = (): number => {
        const readings = confidenceReadingsRef.current;
        if (readings.length === 0) return 0;
        const sumConfidence = readings.reduce((a, b) => a + b, 0);
        return Math.round(sumConfidence * 100);
    };

    const startExercise = (exerciseName: string) => {
        if (!exerciseName) {
            setError('Please select an exercise first');
            return;
        }

        setTargetExercise(exerciseName);
        setExerciseMode(true);
        setExerciseTimer(60);
        setConfidenceReadings([]);
        setCurrentScore(0);
        setShowSummary(false);
        setError('');

        // Start countdown timer
        timerIntervalRef.current = setInterval(() => {
            setExerciseTimer(prev => {
                if (prev <= 1) {
                    stopExercise();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const stopExercise = () => {
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }

        const finalScore = calculateScore();
        const stars = getStarRating(finalScore);
        const readings = confidenceReadingsRef.current;
        const avgConf = readings.length > 0
            ? readings.reduce((a, b) => a + b, 0) / readings.length
            : 0;

        const session: ExerciseSession = {
            exercise: targetExerciseRef.current,
            score: finalScore,
            stars: stars,
            timestamp: new Date().toLocaleTimeString(),
            avgConfidence: avgConf
        };

        setLastSession(session);
        setExerciseHistory(prev => [session, ...prev].slice(0, 20));
        setTotalScore(prev => prev + finalScore);
        setCurrentScore(finalScore);
        setStarRating(stars);
        setExerciseMode(false);
        setShowSummary(true);
    };

    const resetExercise = () => {
        setShowSummary(false);
        setTargetExercise('');
        setCurrentScore(0);
        setStarRating(0);
        setConfidenceReadings([]);
        setExerciseTimer(60);
    };

    useEffect(() => {
        return () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
            }
            if (timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
            }
        };
    }, []);

    const getConfidenceColor = (confidence: number) => {
        if (confidence >= 0.8) return styles.highConfidence;
        if (confidence >= 0.6) return styles.mediumConfidence;
        return styles.lowConfidence;
    };

    const getActivityEmoji = (label: string) => {
        const emojiMap: { [key: string]: string } = {
            'walking upstairs': '🚶‍♂️⬆️',
            'walking downstairs': '🚶‍♂️⬇️',
            'walking': '🚶',
            'sitting': '🪑',
            'standing': '🧍',
            'jogging': '🏃',
        };
        return emojiMap[label.toLowerCase()] || '🎯';
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <h1 className={styles.title}>
                        <span className={styles.titleIcon}>🤖</span>
                        ESP32 ML Activity Monitor
                    </h1>
                    <p className={styles.subtitle}>Real-time activity classification using Edge Impulse</p>
                </div>
            </header>

            <main className={styles.main}>
                {/* Connection Panel */}
                <div className={styles.card}>
                    <div className={styles.cardHeader}>
                        <h2>Connection</h2>
                        <div className={styles.statusBadge} data-connected={isConnected}>
                            <span className={styles.statusDot}></span>
                            {isConnected ? 'Connected' : 'Disconnected'}
                        </div>
                    </div>

                    <div className={styles.connectionForm}>
                        <div className={styles.inputGroup}>
                            <label htmlFor="wsUrl">ESP32 WebSocket URL</label>
                            <input
                                id="wsUrl"
                                type="text"
                                value={wsUrl}
                                onChange={(e) => setWsUrl(e.target.value)}
                                placeholder="ws://192.168.4.1/ws"
                                disabled={isConnected}
                                className={styles.input}
                            />
                            <p className={styles.inputHint}>Data flows: ESP32 → API Route → Dashboard</p>
                        </div>

                        <div className={styles.buttonGroup}>
                            {!isConnected ? (
                                <button onClick={connectWebSocket} className={styles.btnConnect}>
                                    Connect to ESP32
                                </button>
                            ) : (
                                <button onClick={disconnectWebSocket} className={styles.btnDisconnect}>
                                    Disconnect
                                </button>
                            )}
                        </div>

                        {error && (
                            <div className={styles.errorMessage}>
                                ⚠️ {error}
                            </div>
                        )}
                    </div>
                </div>

                {/* Exercise Gamification Panel */}
                <div className={styles.card}>
                    <div className={styles.cardHeader}>
                        <h2>🎯 Exercise Mode</h2>
                        <div className={styles.statsInfo}>
                            <span className={styles.badge}>Total Score: {totalScore}</span>
                            <span className={styles.badge}>Sessions: {exerciseHistory.length}</span>
                        </div>
                    </div>

                    <div className={styles.exercisePanel}>
                        {!exerciseMode && !showSummary && (
                            <>
                                <div className={styles.inputGroup}>
                                    <label htmlFor="exerciseSelect">Select Exercise</label>
                                    <select
                                        id="exerciseSelect"
                                        value={targetExercise}
                                        onChange={(e) => setTargetExercise(e.target.value)}
                                        className={styles.input}
                                        disabled={!isConnected}
                                    >
                                        <option value="">Choose an exercise...</option>
                                        <option value="walking upstairs">Walking Upstairs</option>
                                        <option value="walking downstairs">Walking Downstairs</option>
                                        <option value="walking">Walking</option>
                                        <option value="sitting">Sitting</option>
                                        <option value="standing">Standing</option>
                                        <option value="jogging">Jogging</option>
                                    </select>
                                </div>

                                <button
                                    onClick={() => startExercise(targetExercise)}
                                    disabled={!isConnected || !targetExercise}
                                    className={styles.btnStart}
                                >
                                    Start 60-Second Exercise
                                </button>
                            </>
                        )}

                        {exerciseMode && (
                            <div className={styles.exerciseActive}>
                                <div className={styles.timerCircle}>
                                    <div className={styles.timerText}>{exerciseTimer}</div>
                                    <svg className={styles.timerSvg} viewBox="0 0 100 100">
                                        <circle
                                            className={styles.timerBg}
                                            cx="50"
                                            cy="50"
                                            r="45"
                                        />
                                        <circle
                                            className={styles.timerProgress}
                                            cx="50"
                                            cy="50"
                                            r="45"
                                            style={{
                                                strokeDashoffset: `${283 - (283 * exerciseTimer) / 60}`
                                            }}
                                        />
                                    </svg>
                                </div>

                                <div className={styles.exerciseInfo}>
                                    <h3 className={styles.exerciseName}>
                                        {getActivityEmoji(targetExercise)} {targetExercise.replace(/_/g, ' ').toUpperCase()}
                                    </h3>
                                    <div className={styles.liveStats}>
                                        <div className={styles.statItem}>
                                            <span className={styles.statLabel}>Readings</span>
                                            <span className={styles.statValue}>{confidenceReadings.length}</span>
                                        </div>
                                        <div className={styles.statItem}>
                                            <span className={styles.statLabel}>Avg Confidence</span>
                                            <span className={styles.statValue}>
                                                {confidenceReadings.length > 0
                                                    ? `${((confidenceReadings.reduce((a, b) => a + b, 0) / confidenceReadings.length) * 100).toFixed(1)}%`
                                                    : '0%'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className={styles.formQualityBar}>
                                        <div
                                            className={styles.formQualityFill}
                                            style={{
                                                width: `${confidenceReadings.length > 0
                                                    ? (confidenceReadings.reduce((a, b) => a + b, 0) / confidenceReadings.length) * 100
                                                    : 0}%`
                                            }}
                                        />
                                    </div>
                                </div>

                                <button onClick={stopExercise} className={styles.btnStop}>
                                    Stop Early
                                </button>
                            </div>
                        )}

                        {showSummary && lastSession && (
                            <div className={styles.exerciseSummary}>
                                <div className={styles.celebrationBanner}>
                                    {lastSession.stars >= 4 ? '🎉' : lastSession.stars >= 3 ? '👍' : '💪'} Exercise Complete!
                                </div>

                                <div className={styles.scoreDisplay}>
                                    <div className={styles.scoreNumber}>{lastSession.score}</div>
                                    <div className={styles.scoreLabel}>Points</div>
                                </div>

                                <div className={styles.starContainer}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span
                                            key={star}
                                            className={star <= lastSession.stars ? styles.starFilled : styles.starEmpty}
                                        >
                                            ★
                                        </span>
                                    ))}
                                </div>

                                <div className={styles.summaryStats}>
                                    <div className={styles.summaryItem}>
                                        <span className={styles.summaryLabel}>Exercise</span>
                                        <span className={styles.summaryValue}>
                                            {lastSession.exercise.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <div className={styles.summaryItem}>
                                        <span className={styles.summaryLabel}>Avg Confidence</span>
                                        <span className={styles.summaryValue}>
                                            {(lastSession.avgConfidence * 100).toFixed(1)}%
                                        </span>
                                    </div>
                                    <div className={styles.summaryItem}>
                                        <span className={styles.summaryLabel}>Time</span>
                                        <span className={styles.summaryValue}>{lastSession.timestamp}</span>
                                    </div>
                                </div>

                                <div className={styles.buttonGroup}>
                                    <button onClick={resetExercise} className={styles.btnTryAgain}>
                                        Try Again
                                    </button>
                                    <button onClick={resetExercise} className={styles.btnNewExercise}>
                                        New Exercise
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Exercise History */}
                {exerciseHistory.length > 0 && (
                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <h2>Exercise History</h2>
                            <span className={styles.badge}>{exerciseHistory.length} sessions</span>
                        </div>

                        <div className={styles.exerciseHistoryList}>
                            {exerciseHistory.map((session, index) => (
                                <div key={index} className={styles.exerciseHistoryItem}>
                                    <div className={styles.historyEmoji}>
                                        {getActivityEmoji(session.exercise)}
                                    </div>
                                    <div className={styles.historyContent}>
                                        <div className={styles.historyHeader}>
                                            <span className={styles.historyLabel}>
                                                {session.exercise.replace(/_/g, ' ')}
                                            </span>
                                            <span className={styles.historyTime}>{session.timestamp}</span>
                                        </div>
                                        <div className={styles.historyMeta}>
                                            <div className={styles.historyScore}>
                                                Score: <strong>{session.score}</strong>
                                            </div>
                                            <div className={styles.historyStars}>
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <span
                                                        key={star}
                                                        className={star <= session.stars ? styles.miniStarFilled : styles.miniStarEmpty}
                                                    >
                                                        ★
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Current Activity Display */}
                {currentActivity && (
                    <div className={`${styles.card} ${styles.currentActivityCard}`}>
                        <div className={styles.cardHeader}>
                            <h2>Current Activity</h2>
                            <span className={styles.timestamp}>{currentActivity.timestamp}</span>
                        </div>

                        <div className={styles.activityDisplay}>
                            <div className={styles.activityEmoji}>
                                {getActivityEmoji(currentActivity.label)}
                            </div>
                            <div className={styles.activityInfo}>
                                <h3 className={styles.activityLabel}>
                                    {currentActivity.label.replace(/_/g, ' ').toUpperCase()}
                                </h3>
                                <div className={styles.confidenceContainer}>
                                    <div className={styles.confidenceLabel}>
                                        Confidence: {(currentActivity.confidence * 100).toFixed(1)}%
                                    </div>
                                    <div className={styles.confidenceBar}>
                                        <div
                                            className={`${styles.confidenceFill} ${getConfidenceColor(currentActivity.confidence)}`}
                                            style={{ width: `${currentActivity.confidence * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Statistics */}
                {totalInferences > 0 && (
                    <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <h2>Statistics</h2>
                            <div className={styles.statsInfo}>
                                <span className={styles.badge}>Total: {totalInferences}</span>
                                <button onClick={clearHistory} className={styles.btnClear}>
                                    Clear
                                </button>
                            </div>
                        </div>

                        <div className={styles.statsGrid}>
                            {Object.entries(activityStats).map(([activity, count]) => (
                                <div key={activity} className={styles.statCard}>
                                    <div className={styles.statEmoji}>{getActivityEmoji(activity)}</div>
                                    <div className={styles.statInfo}>
                                        <div className={styles.statLabel}>
                                            {activity.replace(/_/g, ' ')}
                                        </div>
                                        <div className={styles.statValue}>{count}</div>
                                        <div className={styles.statPercent}>
                                            {((count / totalInferences) * 100).toFixed(1)}%
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Activity History */}
                <div className={styles.card}>
                    <div className={styles.cardHeader}>
                        <h2>Activity History</h2>
                        <span className={styles.badge}>{activityHistory.length} events</span>
                    </div>

                    <div className={styles.historyContainer}>
                        {activityHistory.length === 0 ? (
                            <div className={styles.emptyState}>
                                <div className={styles.emptyIcon}>📊</div>
                                <p>No activity detected yet</p>
                                <p className={styles.emptyHint}>Connect to your ESP32 to start monitoring</p>
                            </div>
                        ) : (
                            <div className={styles.historyList}>
                                {activityHistory.map((activity, index) => (
                                    <div key={index} className={styles.historyItem}>
                                        <div className={styles.historyEmoji}>
                                            {getActivityEmoji(activity.label)}
                                        </div>
                                        <div className={styles.historyContent}>
                                            <div className={styles.historyHeader}>
                                                <span className={styles.historyLabel}>
                                                    {activity.label.replace(/_/g, ' ')}
                                                </span>
                                                <span className={styles.historyTime}>{activity.timestamp}</span>
                                            </div>
                                            <div className={styles.historyConfidence}>
                                                <div className={styles.miniConfidenceBar}>
                                                    <div
                                                        className={`${styles.miniConfidenceFill} ${getConfidenceColor(activity.confidence)}`}
                                                        style={{ width: `${activity.confidence * 100}%` }}
                                                    ></div>
                                                </div>
                                                <span className={styles.confidenceText}>
                                                    {(activity.confidence * 100).toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <footer className={styles.footer}>
                <p>ESP32 ML Activity Classification • Edge Impulse Inference • API Route Architecture</p>
            </footer>
        </div>
    );
}
