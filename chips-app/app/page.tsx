"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const LEVEL_SECONDS = 10 * 60; // 10분

const PLAY_ICON = <path d="m8 5 12 7-12 7V5Z" />;
const PAUSE_ICON = <path d="M8 5h3v14H8zM13 5h3v14h-3z" />;

export default function Home() {
  const [baseBlind, setBaseBlind] = useState(100);
  const [level, setLevel] = useState(1);
  const [remaining, setRemaining] = useState(LEVEL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [countdown, setCountdown] = useState<number | "시작!" | null>(null);

  const remainingRef = useRef(LEVEL_SECONDS);
  const countTimerRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // 알림음 생성
  const playBeep = useCallback((frequency = 1000, duration = 150) => {
    let context = audioContextRef.current;
    if (!context) {
      context = new AudioContext();
      audioContextRef.current = context;
    }

    if (context.state === "suspended") {
      context.resume();
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.3, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + duration / 1000,
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + duration / 1000);
  }, []);

  // 카운트다운 정지
  const stopCount = useCallback(() => {
    if (countTimerRef.current !== null) {
      window.clearInterval(countTimerRef.current);
      countTimerRef.current = null;
    }
    setCountdown(null);
  }, []);

  // 카운트다운 시작 (3 → 2 → 1 → "시작!") 후 레벨 타이머 시작
  const startCount = useCallback(() => {
    stopCount();

    let value = 3;
    setCountdown(value);

    // 새로운 카운팅 시작 알림음
    playBeep(1300, 200);

    countTimerRef.current = window.setInterval(() => {
      value -= 1;

      if (value > 0) {
        setCountdown(value);
        playBeep(900, 150);
      } else {
        setCountdown("시작!");
        playBeep(1600, 400);

        if (countTimerRef.current !== null) {
          window.clearInterval(countTimerRef.current);
          countTimerRef.current = null;
        }

        window.setTimeout(() => {
          setCountdown(null);
          setIsRunning(true);
        }, 600);
      }
    }, 1000);
  }, [playBeep, stopCount]);

  // 레벨 타이머 (10분마다 블라인드 2배, 레벨 +1)
  useEffect(() => {
    if (!isRunning) return;

    const id = window.setInterval(() => {
      remainingRef.current -= 1;

      if (remainingRef.current <= 0) {
        remainingRef.current = LEVEL_SECONDS;
        setBaseBlind((prev) => prev * 2);
        setLevel((prev) => prev + 1);
      }

      setRemaining(remainingRef.current);
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning]);

  // 언마운트 시 카운트다운 정리
  useEffect(() => {
    return () => {
      if (countTimerRef.current !== null) {
        window.clearInterval(countTimerRef.current);
      }
    };
  }, []);

  const resetRemaining = (seconds: number) => {
    remainingRef.current = seconds;
    setRemaining(seconds);
  };

  const handlePlay = () => {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (countdown !== null) return;
    startCount();
  };

  const handleReset = () => {
    setIsRunning(false);
    stopCount();
    setBaseBlind(100);
    setLevel(1);
    resetRemaining(LEVEL_SECONDS);
  };

  const handleChips = () => {
    const input = window.prompt("기본 블라인드(100)를 입력하세요.", String(baseBlind));
    if (input === null) return;

    const value = Number(input.replace(/,/g, "").trim());
    if (!Number.isSafeInteger(value) || value <= 0) {
      window.alert("1 이상의 정수를 입력해 주세요.");
      return;
    }

    setBaseBlind(value);
  };

  const timerText = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(
    remaining % 60,
  ).padStart(2, "0")}`;

  const smallBlind = baseBlind.toLocaleString("ko-KR");
  const bigBlind = (baseBlind * 2).toLocaleString("ko-KR");
  const nextSmallBlind = (baseBlind * 2).toLocaleString("ko-KR");
  const nextBigBlind = (baseBlind * 4).toLocaleString("ko-KR");

  return (
    <div>
      <div className="phone">
        <header className="topbar">
          <h1>JM 홀덤</h1>
          <div className="top-actions">
            <button className="ranking" type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 13v5m-4 2h8m-7-2h6" /></svg>
              순위표
            </button>
            <button className="profile" type="button" aria-label="프로필">B</button>
          </div>
        </header>

        <main className="timer-card">
          <section className="level-control" aria-label="레벨 선택">
            <button className="level-arrow previous" type="button" aria-label="이전 레벨">
              <svg viewBox="0 0 24 24"><path d="M8 5 3 12l5 7V5Zm3 0v14l10-7-10-7Z"/></svg>
            </button>
            <div className="level">
              <span>LEVEL</span>
              <strong>{level}</strong>
            </div>
            <button className="level-arrow next" type="button" aria-label="다음 레벨">
              <svg viewBox="0 0 24 24"><path d="M16 5 21 12l-5 7V5Zm-3 0v14L3 12l10-7Z"/></svg>
            </button>
          </section>

          <section className="time-area">
            <div className="timer">{timerText}</div>
            <div className="blinds-label">BLINDS</div>
            <div className="blinds"><span className="blind-small">{smallBlind}</span> / <span className="blind-big">{bigBlind}</span></div>
          </section>

          <div className="separator"></div>
          <div className="next-blinds">NEXT · <span className="next-blind-small">{nextSmallBlind}</span> / <span className="next-blind-big">{nextBigBlind}</span></div>

          <div>
            <button className="chips-btn" type="button" onClick={handleChips}>Chips</button>
            <button className="reset-btn" type="button" onClick={handleReset}>Reset</button>
          </div>

          <div className="controls">
            <button
              className="play"
              type="button"
              onClick={handlePlay}
              aria-label={isRunning ? "일시정지" : "시작"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">{isRunning ? PAUSE_ICON : PLAY_ICON}</svg>
            </button>
            <button className="auto" type="button">AUTO</button>
          </div>

          <section className="chip-legend" aria-label="칩 금액 안내">
            <div className="chip-item"><img src="public/chip-blue.svg" alt="" /><strong>100</strong></div>
            <div className="chip-item"><img src="public/chip-red.svg" alt="" /><strong>1,000</strong></div>
            <div className="chip-item"><img src="public/chip-dark.svg" alt="" /><strong>10,000</strong></div>
          </section>
        </main>
        <div className="home-indicator"><span></span></div>
      </div>

      {countdown !== null && (
        <div className="countdown-overlay">
          <span className="countdown-value">{countdown}</span>
        </div>
      )}

      <div className="modal-backdrop" id="modalBackdrop" hidden>
        <section className="time-modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <button className="close-button" id="closeModal" aria-label="닫기">×</button>
          <h1 className="modal-title" id="modalTitle">시간 조절</h1>

          <div className="time-picker" aria-label="시간 설정">
            <div className="time-unit">
              <button className="adjust-button" id="minuteUp" aria-label="분 증가">+</button>
              <output className="time-value" id="minuteValue">10</output>
              <button className="adjust-button" id="minuteDown" aria-label="분 감소">−</button>
              <span className="unit-label">분</span>
            </div>

            <div className="time-separator" aria-hidden="true">:</div>

            <div className="time-unit">
              <button className="adjust-button" id="secondUp" aria-label="초 증가">+</button>
              <output className="time-value" id="secondValue">00</output>
              <button className="adjust-button" id="secondDown" aria-label="초 감소">−</button>
              <span className="unit-label">초</span>
            </div>
          </div>

          <div className="main-actions">
            <button className="action-button cancel-button" id="cancelButton">취소</button>
            <button className="action-button apply-button" id="applyButton">적용</button>
          </div>

          <div className="bulk-section">
            <p className="bulk-title">전체 레벨 시간 일괄 변경</p>
            <div className="bulk-controls">
              <button className="adjust-button" id="bulkDown" aria-label="일괄 변경 분 감소">−</button>
              <div className="bulk-value">
                <strong id="bulkValue">10</strong>
                <span>분</span>
              </div>
              <button className="adjust-button" id="bulkUp" aria-label="일괄 변경 분 증가">+</button>
              <button className="bulk-apply" id="bulkApply">전체 적용</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
