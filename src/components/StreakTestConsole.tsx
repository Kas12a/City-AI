import React, { useState } from 'react';
import { Play, CheckCircle, AlertTriangle, Clock, RefreshCw, ChevronDown, ChevronUp, Flame, Calendar, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TestCase {
  id: number;
  title: string;
  description: string;
  setup: string;
  action: string;
  expected: string;
  run: () => {
    success: boolean;
    logs: string[];
    resultStreak: number;
    resultDate: string;
  };
}

import { getLocalDateString } from '../lib/dateUtils';

// Pure streak helper function to use for testing
function calculateStreakUpdate(
  prevStreak: number,
  prevLastPracticeDate: string,
  timezone: string,
  currentDate: Date,
  isCompleted: boolean
): { streak: number; lastPracticeDate: string; logs: string[]; todayStr: string } {
  const logs: string[] = [];
  let newStreak = prevStreak;
  let nextLastPracticeDate = prevLastPracticeDate;

  const todayStr = getLocalDateString(timezone, currentDate);
  logs.push(`Formatted current date to local calendar date using timezone "${timezone}": ${todayStr}`);

  if (isCompleted) {
    logs.push(`Practice completed event triggered.`);
    if (!prevLastPracticeDate) {
      newStreak = 1;
      nextLastPracticeDate = todayStr;
      logs.push(`No prior practice date found. Starting new streak of 1 day on ${todayStr}.`);
    } else {
      logs.push(`Prior practice date: ${prevLastPracticeDate}`);
      const dateToday = new Date(todayStr);
      const dateLast = new Date(prevLastPracticeDate);
      const diffTime = dateToday.getTime() - dateLast.getTime();
      const diffDays = Math.round(diffTime / 86400000);
      logs.push(`Difference in local days between ${todayStr} and ${prevLastPracticeDate}: ${diffDays} day(s)`);

      if (diffDays === 1) {
        newStreak = prevStreak + 1;
        nextLastPracticeDate = todayStr;
        logs.push(`Practiced on consecutive day! Streak increments from ${prevStreak} to ${newStreak}.`);
      } else if (diffDays === 0) {
        newStreak = prevStreak || 1;
        nextLastPracticeDate = todayStr;
        logs.push(`Already practiced today (${todayStr}). Streak stays at same value: ${newStreak}.`);
      } else if (diffDays > 1) {
        newStreak = 1;
        nextLastPracticeDate = todayStr;
        logs.push(`Missed at least one full day. Streak resets to 1.`);
      } else {
        // diffDays < 0 (timezone/clock adjustments)
        newStreak = prevStreak || 1;
        logs.push(`Date difference is negative (${diffDays}). Retaining current streak of ${newStreak}.`);
      }
    }
  } else {
    logs.push(`No practice completion event occurred. Streak remains unchanged at ${prevStreak}.`);
  }

  return { streak: newStreak, lastPracticeDate: nextLastPracticeDate, logs, todayStr };
}

export function StreakTestConsole() {
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<Record<number, { success: boolean; logs: string[]; resultStreak: number; resultDate: string }>>({});
  const [hasRun, setHasRun] = useState(false);

  const testCases: TestCase[] = [
    {
      id: 1,
      title: "1. Complete first lesson today",
      description: "Verifies that starting practice on an empty profile sets the streak to 1.",
      setup: "Streak = 0, lastPracticeDate = '', Timezone = 'America/New_York', Date = '2026-07-01'",
      action: "Complete a practice lesson",
      expected: "Streak = 1, lastPracticeDate = '2026-07-01'",
      run: () => {
        const currentDate = new Date('2026-07-01T12:00:00-04:00'); // America/New_York time
        const res = calculateStreakUpdate(0, "", "America/New_York", currentDate, true);
        const success = res.streak === 1 && res.lastPracticeDate === "2026-07-01";
        return {
          success,
          logs: res.logs,
          resultStreak: res.streak,
          resultDate: res.lastPracticeDate
        };
      }
    },
    {
      id: 2,
      title: "2. Complete five lessons today",
      description: "Verifies completing multiple lessons on the same local calendar day does not increment the streak more than once.",
      setup: "Streak = 1, lastPracticeDate = '2026-07-01', Timezone = 'America/New_York', Date = '2026-07-01'",
      action: "Complete 4 subsequent lessons on the same day",
      expected: "Streak = 1 (remains 1), lastPracticeDate = '2026-07-01'",
      run: () => {
        const logs: string[] = [];
        let streak = 1;
        let lastDate = "2026-07-01";
        const timezone = "America/New_York";
        const currentDate = new Date('2026-07-01T15:00:00-04:00');

        // Loop completing 4 more times
        for (let i = 1; i <= 4; i++) {
          logs.push(`--- Simulation lesson completion #${i + 1} ---`);
          const res = calculateStreakUpdate(streak, lastDate, timezone, currentDate, true);
          streak = res.streak;
          lastDate = res.lastPracticeDate;
          logs.push(...res.logs);
        }

        const success = streak === 1 && lastDate === "2026-07-01";
        return {
          success,
          logs,
          resultStreak: streak,
          resultDate: lastDate
        };
      }
    },
    {
      id: 3,
      title: "3. Complete lesson tomorrow",
      description: "Verifies coming back the next day increases the streak by 1.",
      setup: "Streak = 1, lastPracticeDate = '2026-07-01', Timezone = 'America/New_York', Date = '2026-07-02'",
      action: "Complete 1 lesson tomorrow",
      expected: "Streak = 2, lastPracticeDate = '2026-07-02'",
      run: () => {
        const currentDate = new Date('2026-07-02T10:00:00-04:00');
        const res = calculateStreakUpdate(1, "2026-07-01", "America/New_York", currentDate, true);
        const success = res.streak === 2 && res.lastPracticeDate === "2026-07-02";
        return {
          success,
          logs: res.logs,
          resultStreak: res.streak,
          resultDate: res.lastPracticeDate
        };
      }
    },
    {
      id: 4,
      title: "4. Miss a full day (Streak Reset)",
      description: "Verifies that missing a full calendar day resets the streak back to 1 upon completing a lesson.",
      setup: "Streak = 5, lastPracticeDate = '2026-07-01', Timezone = 'America/New_York', Date = '2026-07-03'",
      action: "Complete 1 lesson after missing July 2nd entirely",
      expected: "Streak = 1, lastPracticeDate = '2026-07-03'",
      run: () => {
        const currentDate = new Date('2026-07-03T09:00:00-04:00');
        const res = calculateStreakUpdate(5, "2026-07-01", "America/New_York", currentDate, true);
        const success = res.streak === 1 && res.lastPracticeDate === "2026-07-03";
        return {
          success,
          logs: res.logs,
          resultStreak: res.streak,
          resultDate: res.lastPracticeDate
        };
      }
    },
    {
      id: 5,
      title: "5. Manual lesson/mission shift",
      description: "Verifies changing lessons manually without completing a practice session does not affect the streak or practice date.",
      setup: "Streak = 3, lastPracticeDate = '2026-07-01', Timezone = 'America/New_York', Date = '2026-07-02'",
      action: "User manually switches/navigates missions (isCompleted = false)",
      expected: "Streak = 3, lastPracticeDate = '2026-07-01' (no change)",
      run: () => {
        const currentDate = new Date('2026-07-02T14:00:00-04:00');
        const res = calculateStreakUpdate(3, "2026-07-01", "America/New_York", currentDate, false);
        const success = res.streak === 3 && res.lastPracticeDate === "2026-07-01";
        return {
          success,
          logs: res.logs,
          resultStreak: res.streak,
          resultDate: res.lastPracticeDate
        };
      }
    },
    {
      id: 6,
      title: "6. User is in Europe/London",
      description: "Verifies the reset clock triggers exactly at local midnight in Europe/London timezone.",
      setup: "Streak = 1, lastPracticeDate = '2026-07-01', Timezone = 'Europe/London', UTC Date = '2026-07-01T23:30:00Z' (which is 2026-07-02T00:30:00+01:00 London Daylight Time)",
      action: "Complete a practice session in London timezone",
      expected: "Streak = 2, lastPracticeDate = '2026-07-02'",
      run: () => {
        // July 1st 23:30 UTC is July 2nd 00:30 London Time (British Summer Time, UTC+1)
        const currentDate = new Date('2026-07-01T23:30:00Z');
        const res = calculateStreakUpdate(1, "2026-07-01", "Europe/London", currentDate, true);
        const success = res.streak === 2 && res.lastPracticeDate === "2026-07-02";
        return {
          success,
          logs: res.logs,
          resultStreak: res.streak,
          resultDate: res.lastPracticeDate
        };
      }
    }
  ];

  const runAllTests = () => {
    const newResults: typeof results = {};
    testCases.forEach(tc => {
      newResults[tc.id] = tc.run();
    });
    setResults(newResults);
    setHasRun(true);
  };

  return (
    <div className="bg-slate-900 border border-white/10 rounded-[2rem] shadow-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Flame className="w-6 h-6 text-orange-400 animate-pulse" />
          <div>
            <h3 className="font-bold text-lg text-white">Streak Diagnostic Lab</h3>
            <p className="text-xs text-slate-400">Run and verify the 6 required calendar streak rules</p>
          </div>
        </div>
        {isOpen ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="border-t border-white/5 bg-slate-950/40"
          >
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400 text-sm font-medium">
                  Verify the timezone-aware calendar streak logic.
                </span>
                <button
                  onClick={runAllTests}
                  className="px-4 py-2 bg-gradient-to-r from-teal-500 to-indigo-500 text-white font-extrabold text-sm rounded-xl shadow-lg hover:from-teal-400 hover:to-indigo-400 active:scale-95 transition-all flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" /> Run Diagnostic Suite
                </button>
              </div>

              <div className="space-y-4">
                {testCases.map((tc) => {
                  const res = results[tc.id];
                  return (
                    <div key={tc.id} className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="font-bold text-white text-sm">{tc.title}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">{tc.description}</p>
                        </div>
                        {res ? (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            res.success ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {res.success ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                            {res.success ? "PASSED" : "FAILED"}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-slate-500 border border-white/5 px-2.5 py-1 rounded-full">
                            IDLE
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] font-mono bg-slate-950/60 p-2.5 rounded-lg border border-white/5 text-slate-400">
                        <div>
                          <span className="text-slate-500 block">Setup:</span>
                          <span className="text-slate-300">{tc.setup}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Action:</span>
                          <span className="text-slate-300">{tc.action}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Expected:</span>
                          <span className="text-teal-400 font-bold">{tc.expected}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Result:</span>
                          {res ? (
                            <span className="text-indigo-400 font-bold">
                              Streak = {res.resultStreak}, lastPracticeDate = '{res.resultDate}'
                            </span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </div>
                      </div>

                      {res && (
                        <details className="group">
                          <summary className="text-[11px] text-slate-400 hover:text-white cursor-pointer select-none font-semibold flex items-center gap-1">
                            <span className="transition-transform group-open:rotate-90">▶</span> View detailed logs
                          </summary>
                          <div className="mt-2 space-y-1 p-3 bg-slate-950/90 rounded-xl border border-white/5 font-mono text-[10px] text-slate-300 max-h-32 overflow-y-auto leading-relaxed">
                            {res.logs.map((log, i) => (
                              <div key={i} className="flex items-start gap-1.5">
                                <span className="text-slate-500 font-bold">{i + 1}.</span>
                                <span>{log}</span>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
